import { ActionButton } from "@/components/action-button";
import { PasswordField } from "@/components/field";
import { Screen } from "@/components/screen";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { api } from "@/lib/api";
import { signOut } from "@/lib/auth";
import { errorMessage } from "@/lib/errors";
import { formatNaira } from "@/lib/format";
import { useBalance, useProfile } from "@/lib/queries";
import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { AlertTriangleIcon } from "lucide-react-native";
import * as React from "react";
import { Alert, View } from "react-native";

export default function DeleteAccount() {
  const role = useProfile().data?.role;
  const balance = useBalance().data?.balance ?? 0;
  const blockers = useQuery({ queryKey: ["deletion-blockers"], queryFn: api.deletionBlockers });
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  const blocked = !!blockers.data?.length;

  function remove() {
    Alert.alert("Delete your account?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          setBusy(true);
          setError(null);
          try {
            await api.deleteAccount(password);
            await signOut();
          } catch (e) {
            setError(errorMessage(e));
          } finally {
            setBusy(false);
          }
        },
      },
    ]);
  }

  const isDriver = role === "driver";

  return (
    <Screen
      title="Delete account"
      subtitle="Deleting your account removes your profile, phone number, beneficiaries and saved settings. You won't be able to sign in again with it."
      footer={
        <ActionButton
          label="Delete my account"
          variant="destructive"
          loading={busy}
          disabled={!password || blocked}
          onPress={remove}
        />
      }
    >
      <View className="gap-5">
        <Text className="text-[14px] leading-5 text-muted-foreground">
          We keep a record of past transactions, without your name, for as long as financial
          regulations require.
        </Text>
        {blocked ? (
          <View className="flex-row gap-3 rounded-2xl bg-warning/10 p-4">
            <Icon as={AlertTriangleIcon} size={20} className="text-warning" />
            <View className="flex-1 gap-2">
              {blockers.data!.includes("BALANCE_NOT_ZERO") ? (
                <Text className="text-[14px] leading-5">
                  {"You still have "}
                  {formatNaira(balance)}
                  {" in your wallet. "}
                  {isDriver ? "Withdraw it first." : "Spend it or send it to someone first."}
                </Text>
              ) : null}
              {blockers.data!.includes("PAYOUT_PENDING") ? (
                <Text className="text-[14px] leading-5">
                  A payout is still on its way. Try again once it completes.
                </Text>
              ) : null}
              {isDriver && blockers.data!.includes("BALANCE_NOT_ZERO") ? (
                <Text
                  className="text-[14px] font-semibold text-link"
                  onPress={() => router.push("/withdraw")}
                >
                  Withdraw now
                </Text>
              ) : null}
            </View>
          </View>
        ) : null}
        <PasswordField
          label="Enter your password to confirm"
          textContentType="password"
          value={password}
          onChangeText={setPassword}
          error={error}
        />
      </View>
    </Screen>
  );
}
