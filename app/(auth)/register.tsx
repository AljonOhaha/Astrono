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

export default function RegisterScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  async function handleRegister() {
    setError('');
    if (!email || !password || !confirm) {
      setError('Please fill in all fields.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      const result = await authService.register(email, password);
      if (result.error) {
        setError(result.error);
      } else if (result.requiresConfirmation) {
        setSuccessMessage('Account created! Check your email to confirm.');
        setEmail('');
        setPassword('');
        setConfirm('');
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
          <Text className="text-text-primary text-2xl font-semibold mt-5 mb-1">Create account</Text>
          <Text className="text-text-muted text-sm">Join the stargazing community</Text>
        </View>

        {error !== '' && (
          <View className="bg-error/10 rounded-xl px-4 py-3 mb-5">
            <Text className="text-error text-sm">{error}</Text>
          </View>
        )}

        {successMessage !== '' && (
          <View className="bg-success/10 rounded-xl px-4 py-3 mb-5">
            <Text className="text-success text-sm">{successMessage}</Text>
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

        <View className="mb-4">
          <Text className="text-text-secondary text-sm mb-2">Password</Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="At least 6 characters"
            placeholderTextColor="#52525B"
            secureTextEntry
            className="px-4 py-3.5 bg-surface rounded-xl text-text-primary text-sm"
          />
        </View>

        <View className="mb-6">
          <Text className="text-text-secondary text-sm mb-2">Confirm password</Text>
          <TextInput
            value={confirm}
            onChangeText={setConfirm}
            placeholder="Re-enter password"
            placeholderTextColor="#52525B"
            secureTextEntry
            className="px-4 py-3.5 bg-surface rounded-xl text-text-primary text-sm"
          />
        </View>

        <TouchableOpacity
          className="py-4 bg-primary rounded-xl items-center mb-6"
          onPress={handleRegister}
          disabled={loading}
          style={{ opacity: loading ? 0.6 : 1 }}
        >
          <Text className="text-white text-sm font-semibold">
            {loading ? 'Creating account...' : 'Create account'}
          </Text>
        </TouchableOpacity>

        <Text className="text-center text-text-muted text-sm">
          Already have an account?{' '}
          <Text
            className="text-primaryLight font-medium"
            onPress={() => router.push('/(auth)/login')}
          >
            Sign in
          </Text>
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
