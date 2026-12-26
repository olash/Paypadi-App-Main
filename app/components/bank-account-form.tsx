import { Field } from "@/components/field";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Text } from "@/components/ui/text";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import type { Bank } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2Icon, ChevronDownIcon, SearchIcon, XIcon } from "lucide-react-native";
import * as React from "react";
import { ActivityIndicator, FlatList, Modal, Pressable, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export type BankAccountValue = {
  bankCode: string;
  bankName: string;
  accountNumber: string;
  /** Set once the account has been resolved (verified) with the bank. */
  accountName: string | null;
};

/** Searchable full-screen list of Nigerian banks. */
function BankPicker({
  visible,
  onClose,
  onPick,
}: {
  visible: boolean;
  onClose: () => void;
  onPick: (bank: Bank) => void;
}) {
  const [query, setQuery] = React.useState("");
  const banks = useQuery({
    queryKey: ["banks"],
    queryFn: () => api.banks().then((r) => r.banks),
    enabled: visible,
    staleTime: 86400000,
  });
  const filtered = (banks.data ?? []).filter((b) =>
    b.name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView edges={["bottom"]} className="flex-1 bg-background">
        <View className="flex-row items-center justify-between px-5 pb-3 pt-5">
          <Text className="text-[22px] font-bold">Choose bank</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close"
            onPress={onClose}
            className="size-10 items-center justify-center rounded-full bg-secondary"
          >
            <Icon as={XIcon} size={20} />
          </Pressable>
        </View>
        <View className="mx-5 mb-3 h-12 flex-row items-center gap-2 rounded-2xl bg-secondary px-4">
          <Icon as={SearchIcon} size={18} className="text-muted-foreground" />
          <Input
            value={query}
            onChangeText={setQuery}
            placeholder="Search banks"
            autoFocus
            className="h-full flex-1 border-0 bg-transparent px-0 shadow-none dark:bg-transparent"
          />
        </View>
        {banks.isLoading ? (
          <ActivityIndicator className="mt-10" />
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(b) => b.code + b.name}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => (
              <Pressable
                accessibilityRole="button"
                onPress={() => onPick(item)}
                className="px-5 py-4 active:bg-secondary"
              >
                <Text className="text-[16px]">{item.name}</Text>
              </Pressable>
            )}
            ItemSeparatorComponent={() => <View className="mx-5 h-hairline bg-border" />}
          />
        )}
      </SafeAreaView>
    </Modal>
  );
}

/**
 * Bank + NUBAN entry. Once a bank is chosen and 10 digits are entered, the account is resolved
 * and `accountName` is filled in via `onChange`.
 */
export function BankAccountForm({
  value,
  onChange,
}: {
  value: BankAccountValue;
  onChange: (value: BankAccountValue) => void;
}) {
  const [picking, setPicking] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [resolving, setResolving] = React.useState(false);

  React.useEffect(() => {
    if (value.accountNumber.length !== 10 || !value.bankCode || value.accountName) return;
    let cancelled = false;
    setResolving(true);
    setError(null);
    api
      .resolveBankAccount(value.accountNumber, value.bankCode)
      .then((r) => {
        if (!cancelled) onChange({ ...value, accountName: r.account_name });
      })
      .catch((e) => {
        if (!cancelled) setError(errorMessage(e));
      })
      .finally(() => {
        if (!cancelled) setResolving(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value.accountNumber, value.bankCode]);

  return (
    <View className="gap-5">
      <View className="gap-2">
        <Label className="text-sm font-medium text-muted-foreground">Bank</Label>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={value.bankName ? `Bank, ${value.bankName}` : "Choose your bank"}
          onPress={() => setPicking(true)}
          className="h-14 flex-row items-center justify-between rounded-2xl border border-input bg-card px-4 active:bg-secondary"
        >
          <Text className={cn("text-[17px]", !value.bankName && "text-muted-foreground")}>
            {value.bankName || "Choose your bank"}
          </Text>
          <Icon as={ChevronDownIcon} size={20} className="text-muted-foreground" />
        </Pressable>
      </View>
      <Field
        label="Account number"
        placeholder="10-digit NUBAN"
        keyboardType="number-pad"
        maxLength={10}
        value={value.accountNumber}
        onChangeText={(t) =>
          onChange({ ...value, accountNumber: t.replace(/\D/g, ""), accountName: null })
        }
        error={error}
        right={resolving ? <ActivityIndicator /> : null}
      />
      {value.accountName ? (
        <View className="flex-row items-center gap-3 rounded-2xl bg-accent p-4">
          <Icon as={CheckCircle2Icon} size={20} className="text-accent-foreground" />
          <Text className="flex-1 text-[16px] font-semibold text-accent-foreground">
            {value.accountName}
          </Text>
        </View>
      ) : null}
      <BankPicker
        visible={picking}
        onClose={() => setPicking(false)}
        onPick={(bank) => {
          setPicking(false);
          onChange({ ...value, bankCode: bank.code, bankName: bank.name, accountName: null });
        }}
      />
    </View>
  );
}
