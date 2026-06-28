import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SendIcon } from '../../components/icons/SendIcon';
import { StarIcon } from '../../components/icons/StarIcon';

const SUGGESTIONS = [
  'When is the next meteor shower?',
  'What is a lunar eclipse?',
  'How far away is Jupiter?',
  'Best time to stargaze tonight?',
];

type Message = { role: 'user' | 'assistant'; content: string };

const SYSTEM = `You are Stella, a friendly AI astronomy guide inside a mobile astronomy app. Answer questions about stars, planets, meteor showers, eclipses, constellations, and space. Keep replies concise — 2-4 sentences max for mobile. Be warm and use the occasional astronomy emoji.`;

export default function ChatScreen() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: "Hi, I'm Stella — your astronomy guide. Ask me anything about the night sky.",
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const listRef = useRef<FlatList>(null);

  async function send(text?: string) {
    const msg = (text || input).trim();
    if (!msg || loading) return;
    setInput('');

    const updated: Message[] = [...messages, { role: 'user', content: msg }];
    setMessages(updated);
    setLoading(true);

    try {
      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.EXPO_PUBLIC_OPENROUTER_KEY}`,
        },
        body: JSON.stringify({
          model: 'cohere/north-mini-code:free',
          messages: [
            { role: 'system', content: SYSTEM },
            ...updated.map((m) => ({
              role: m.role === 'assistant' ? 'assistant' : 'user',
              content: m.content,
            })),
          ],
        }),
      });

      const data = await res.json();
      const reply =
        data?.choices?.[0]?.message?.content ||
        data?.error?.message ||
        'No response received.';
      setMessages([...updated, { role: 'assistant', content: reply }]);
    } catch {
      setMessages([
        ...updated,
        {
          role: 'assistant',
          content: 'Lost signal — check your connection and try again.',
        },
      ]);
    }

    setLoading(false);
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View className="flex-row items-center gap-3 px-5 pt-14 pb-4">
        <View className="w-10 h-10 rounded-full bg-surface items-center justify-center">
          <StarIcon size={18} color="#A5B4FC" />
        </View>
        <View>
          <Text className="text-text-primary text-base font-semibold">Stella</Text>
          <Text className="text-text-muted text-xs">Astronomy guide</Text>
        </View>
      </View>

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(_, i) => i.toString()}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 12, gap: 12 }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View
            className={`flex-row items-end gap-2 ${item.role === 'user' ? 'flex-row-reverse' : ''}`}
          >
            {item.role === 'assistant' && (
              <View className="w-7 h-7 rounded-full bg-surface items-center justify-center mb-0.5">
                <StarIcon size={13} color="#71717A" />
              </View>
            )}
            <View
              className={`max-w-[80%] px-3.5 py-2.5 rounded-2xl ${
                item.role === 'user'
                  ? 'bg-primary rounded-br-sm'
                  : 'bg-surface rounded-bl-sm'
              }`}
            >
              <Text
                className={`text-sm leading-5 ${
                  item.role === 'user' ? 'text-white' : 'text-text-secondary'
                }`}
              >
                {item.content}
              </Text>
            </View>
          </View>
        )}
        ListFooterComponent={
          loading ? (
            <View className="flex-row items-end gap-2">
              <View className="w-7 h-7 rounded-full bg-surface items-center justify-center">
                <StarIcon size={13} color="#71717A" />
              </View>
              <View className="bg-surface rounded-2xl rounded-bl-sm px-4 py-3">
                <ActivityIndicator size="small" color="#818CF8" />
              </View>
            </View>
          ) : null
        }
      />

      {messages.length <= 1 && (
        <View className="px-5 pb-2 gap-2">
          {SUGGESTIONS.map((q) => (
            <TouchableOpacity
              key={q}
              className="px-4 py-3 bg-surface rounded-xl"
              activeOpacity={0.7}
              onPress={() => send(q)}
            >
              <Text className="text-text-tertiary text-sm">{q}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <View className="flex-row gap-2 px-4 py-3 pb-7 bg-background border-t border-border">
        <TextInput
          className="flex-1 bg-surface rounded-full px-4 py-3 text-text-primary text-sm max-h-24"
          value={input}
          onChangeText={setInput}
          placeholder="Ask about the cosmos..."
          placeholderTextColor="#52525B"
          onSubmitEditing={() => send()}
          returnKeyType="send"
          multiline
        />
        <TouchableOpacity
          className="w-11 h-11 rounded-full bg-primary items-center justify-center"
          onPress={() => send()}
          disabled={loading || !input.trim()}
          style={{ opacity: loading || !input.trim() ? 0.4 : 1 }}
        >
          <SendIcon color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
