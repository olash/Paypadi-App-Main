import { ActionButton } from "@/components/action-button";
import { AmountEntry } from "@/components/amount-entry";
import { QrCard } from "@/components/qr-card";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { formatNaira, formatPhone } from "@/lib/format";
import { haptic } from "@/lib/haptics";
import { useDriver, useProfile } from "@/lib/queries";
import { requestQr, userQr } from "@/lib/qr";
import { cn } from "@/lib/utils";
import * as Sharing from "expo-sharing";
import { Share2Icon, XIcon } from "lucide-react-native";
import * as React from "react";
import { Modal, Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { captureRef } from "react-native-view-shot";
import { toast } from "sonner-native";

type Mode = "any" | "fare";
type FareRequest = { id: string; amount: number };

const MODES: Mode[] = ["any", "fare"];

export default function Receive() {
  const profile = useProfile().data!;
  const { data: driver } = useDriver();
  const [mode, setMode] = React.useState<Mode>("any");
  const [request, setRequest] = React.useState<FareRequest | null>(null);
  const [picking, setPicking] = React.useState(false);
  const qrRef = React.useRef<View>(null);

  const isFare = mode === "fare";
  const value = isFare && request ? requestQr(request.id) : userQr(profile.id);
  const lines = [driver ? `Cab ${driver.cab_number}` : "", formatPhone(profile.phone)].filter(
    Boolean,
  );

  const share = async () => {
    try {
      const uri = await captureRef(qrRef, { format: "png", quality: 1, result: "tmpfile" });
      await Sharing.shareAsync(uri, { mimeType: "image/png", dialogTitle: "My Paypadi QR" });
    } catch {
      toast.error("Couldn't share the QR code");
    }
  };

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-background">
      <ScrollView
        contentContainerClassName="gap-5 px-5 pb-10 pt-3"
        showsVerticalScrollIndicator={false}
      >
        <View className="gap-1">
          <Text accessibilityRole="header" className="text-[28px] font-bold tracking-tight">
            Receive fares
          </Text>
          <Text className="text-base text-muted-foreground">
            Commuters scan this, or type your cab or phone number.
          </Text>
        </View>
        <View className="flex-row rounded-full bg-secondary p-1" accessibilityRole="tablist">
          {MODES.map((m) => {
            const selected = mode === m;
            return (
              <Pressable
                key={m}
                accessibilityRole="tab"
                accessibilityState={{ selected }}
                onPress={() => {
                  haptic.tap();
                  if (m === "fare" && !request) {
                    setPicking(true);
                  } else {
                    setMode(m);
                  }
                }}
                className={cn("flex-1 items-center rounded-full py-2.5", selected && "bg-card")}
              >
                <Text
                  className={cn("text-[15px] font-semibold", !selected && "text-muted-foreground")}
                >
                  {m === "any" ? "Any amount" : "Set fare"}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <QrCard
          ref={qrRef}
          value={value}
          title={profile.full_name}
          lines={lines}
          amount={isFare && request ? formatNaira(request.amount, { decimals: false }) : undefined}
        />
        <View className="gap-3">
          {isFare && request ? (
            <ActionButton
              label="Change fare"
              variant="secondary"
              onPress={() => setPicking(true)}
            />
          ) : null}
          <ActionButton
            label="Share or print QR"
            variant="secondary"
            icon={<Icon as={Share2Icon} size={18} />}
            onPress={share}
          />
        </View>
      </ScrollView>
      <FarePicker
        visible={picking}
        initial={profile.settings!.default_fare ?? 0}
        onClose={() => setPicking(false)}
        onCreated={(req) => {
          setRequest(req);
          setMode("fare");
          setPicking(false);
        }}
      />
    </SafeAreaView>
  );
}

function FarePicker({
  visible,
  initial,
  onClose,
  onCreated,
}: {
  visible: boolean;
  initial: number;
  onClose: () => void;
  onCreated: (request: FareRequest) => void;
}) {
  const [kobo, setKobo] = React.useState(initial);
  const [loading, setLoading] = React.useState(false);

  const create = async () => {
    setLoading(true);
    try {
      const req = await api.createPaymentRequest(kobo);
      // Remember this fare as the default for next time; failures here don't matter.
      api.updateSettings({ default_fare: kobo }).catch(() => {});
      onCreated({ id: req.id, amount: req.amount });
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView edges={["bottom"]} className="flex-1 bg-background">
        <View className="flex-row items-center justify-between px-5 pt-5">
          <Text className="text-[22px] font-bold">Set fare</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close"
            onPress={onClose}
            className="size-10 items-center justify-center rounded-full bg-secondary"
          >
            <Icon as={XIcon} size={20} />
          </Pressable>
        </View>
        <AmountEntry kobo={kobo} onChange={setKobo} />
        <View className="gap-2 px-5 pb-3 pt-4">
          <Text className="text-center text-[13px] text-muted-foreground">
            Every rider who scans pays this amount. The code works for 12 hours.
          </Text>
          <ActionButton
            label="Create fare QR"
            loading={loading}
            disabled={kobo < 100}
            onPress={create}
          />
        </View>
      </SafeAreaView>
    </Modal>
  );
}
