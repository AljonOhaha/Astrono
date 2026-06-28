import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { LogoIcon } from '../../components/icons/LogoIcon';
import { authService } from '../../services/authService';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    setError('');
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }
    setLoading(true);
    try {
      const result = await authService.login(email, password);
      if (result.error) {
        setError(result.error);
      } else {
        router.replace('/(tabs)');
      }
    } catch {
      setError('Connection failed. Try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: 'center',
          padding: 28,
          maxWidth: 400,
          width: '100%',
          alignSelf: 'center',
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View className="items-center mb-10">
          <LogoIcon size={40} color="#A5B4FC" />
          <Text className="text-text-primary text-2xl font-semibold mt-5 mb-1">Welcome back</Text>
          <Text className="text-text-muted text-sm">Sign in to continue</Text>
        </View>

        {error !== '' && (
          <View className="bg-error/10 rounded-xl px-4 py-3 mb-5">
            <Text className="text-error text-sm">{error}</Text>
          </View>
        )}

        <View className="mb-4">
          <Text className="text-text-secondary text-sm mb-2">Email</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            placeholderTextColor="#52525B"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            className="px-4 py-3.5 bg-surface rounded-xl text-text-primary text-sm"
          />
        </View>

        <View className="mb-6">
          <Text className="text-text-secondary text-sm mb-2">Password</Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Enter your password"
            placeholderTextColor="#52525B"
            secureTextEntry
            className="px-4 py-3.5 bg-surface rounded-xl text-text-primary text-sm"
          />
        </View>

        <TouchableOpacity
          className="py-4 bg-primary rounded-xl items-center mb-6"
          onPress={handleLogin}
          disabled={loading}
          style={{ opacity: loading ? 0.6 : 1 }}
        >
          <Text className="text-white text-sm font-semibold">
            {loading ? 'Signing in...' : 'Sign in'}
          </Text>
        </TouchableOpacity>

        <Text className="text-center text-text-muted text-sm">
          Don&apos;t have an account?{' '}
          <Text
            className="text-primaryLight font-medium"
            onPress={() => router.push('/(auth)/register')}
          >
            Create one
          </Text>
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
