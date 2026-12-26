import { router } from "expo-router";
import { useRef, useState } from "react";
import { type TextInput, View } from "react-native";

import { ActionButton } from "@/components/action-button";
import { Field } from "@/components/field";
import { Screen } from "@/components/screen";

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export default function Details() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const emailRef = useRef<TextInput>(null);
  const nameOk = name.trim().split(/\s+/).length >= 2 && name.trim().length >= 4;
  const emailOk = EMAIL_RE.test(email.trim());

  const next = () => {
    if (!nameOk || !emailOk) return;
    router.push({ pathname: "/role", params: { name: name.trim(), email: email.trim() } });
  };

  return (
    <Screen
      title="About you"
      subtitle="Use the name on your bank account so transfers to you match."
      footer={<ActionButton label="Continue" disabled={!nameOk || !emailOk} onPress={next} />}
    >
      <View className="gap-5">
        <Field
          label="Full name"
          placeholder="First and last name"
          textContentType="name"
          autoComplete="name"
          autoCapitalize="words"
          autoFocus
          value={name}
          onChangeText={setName}
          returnKeyType="next"
          onSubmitEditing={() => emailRef.current?.focus()}
        />
        <Field
          ref={emailRef}
          label="Email"
          placeholder="you@example.com"
          keyboardType="email-address"
          textContentType="emailAddress"
          autoComplete="email"
          autoCapitalize="none"
          autoCorrect={false}
          value={email}
          onChangeText={setEmail}
          hint="For receipts and account notices."
          error={email.length > 3 && !emailOk ? "Enter a valid email" : null}
          returnKeyType="done"
          onSubmitEditing={next}
        />
      </View>
    </Screen>
  );
}
