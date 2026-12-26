import { ActionButton } from "@/components/action-button";
import { Wordmark } from "@/components/brand";
import { Icon } from "@/components/ui/icon";
import { Skeleton } from "@/components/ui/skeleton";
import { Text } from "@/components/ui/text";
import { formatNaira } from "@/lib/format";
import { useProfile, useReceipt, useTransaction } from "@/lib/queries";
import { receiptModel, shareReceiptPdf } from "@/lib/receipt";
import { cn } from "@/lib/utils";
import * as Sharing from "expo-sharing";
import { router, useLocalSearchParams } from "expo-router";
import {
  CheckCircle2Icon,
  ClockIcon,
  FileTextIcon,
  ImageIcon,
  MessageCircleWarningIcon,
  XCircleIcon,
} from "lucide-react-native";
import * as React from "react";
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { captureRef } from "react-native-view-shot";
import { toast } from "sonner-native";

const TONES = {
  success: { icon: CheckCircle2Icon, pill: "bg-accent", text: "text-accent-foreground" },
  pending: { icon: ClockIcon, pill: "bg-warning/15", text: "text-warning" },
  failed: { icon: XCircleIcon, pill: "bg-destructive/10", text: "text-destructive" },
};

/** Maps a transaction type to the report-problem category it should pre-select. */
const REPORT_CATEGORY: Record<string, string> = {
  funding: "top_up",
  withdrawal: "withdrawal",
  reversal: "withdrawal",
};

type ReceiptRow = [label: string, value: string, strong?: boolean];

export default function Receipt() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const me = useProfile().data!.id;
  const tx = useTransaction(id);
  const receipt = useReceipt(id);
  const cardRef = React.useRef<View>(null);
  const [sharing, setSharing] = React.useState<"pdf" | "image" | null>(null);

  if (!tx.data) {
    return (
      <View className="flex-1 gap-4 bg-background p-5">
        <Skeleton className="h-80 rounded-3xl" />
      </View>
    );
  }

  const model = receiptModel(tx.data, me, receipt.data);
  const tone = TONES[model.status.tone as keyof typeof TONES];

  const sharePdf = async () => {
    setSharing("pdf");
    await shareReceiptPdf(tx.data!, me, receipt.data).catch(() =>
      toast.error("Couldn't create the PDF"),
    );
    setSharing(null);
  };

  const shareImage = async () => {
    setSharing("image");
    try {
      const uri = await captureRef(cardRef, { format: "png", quality: 1, result: "tmpfile" });
      await Sharing.shareAsync(uri, {
        mimeType: "image/png",
        dialogTitle: `Receipt ${tx.data!.reference}`,
      });
    } catch {
      toast.error("Couldn't create the image");
    }
    setSharing(null);
  };

  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-background">
      <ScrollView contentContainerClassName="px-5 pb-6 pt-2" showsVerticalScrollIndicator={false}>
        <View ref={cardRef} collapsable={false} className="gap-6 rounded-3xl bg-card p-6">
          <View className="flex-row items-center justify-between">
            <Wordmark height={20} />
            <View className={cn("flex-row items-center gap-1.5 rounded-full px-3 py-1", tone.pill)}>
              <Icon as={tone.icon} size={14} className={tone.text} />
              <Text className={cn("text-[13px] font-semibold", tone.text)}>
                {model.status.text}
              </Text>
            </View>
          </View>
          <View className="gap-1">
            <Text className="text-[15px] text-muted-foreground">{model.label}</Text>
            <Text
              className={cn(
                "text-[38px] font-extrabold tracking-tight",
                model.incoming && "text-success",
              )}
              style={{ fontVariant: ["tabular-nums"] }}
            >
              {formatNaira(model.amount)}
            </Text>
          </View>
          <Rows title="Money breakdown" rows={model.breakdown} loading={receipt.isLoading} />
          <Rows title="Details" rows={model.details} />
        </View>
      </ScrollView>
      <View className="gap-3 px-5 pb-3">
        <View className="flex-row gap-3">
          <ActionButton
            className="flex-1"
            label="PDF"
            variant="secondary"
            loading={sharing === "pdf"}
            icon={<Icon as={FileTextIcon} size={18} />}
            onPress={sharePdf}
          />
          <ActionButton
            className="flex-1"
            label="Image"
            variant="secondary"
            loading={sharing === "image"}
            icon={<Icon as={ImageIcon} size={18} />}
            onPress={shareImage}
          />
        </View>
        <ActionButton
          label="Report a problem"
          variant="ghost"
          icon={<Icon as={MessageCircleWarningIcon} size={18} className="text-link" />}
          onPress={() =>
            router.push({
              pathname: "/settings/report-problem",
              params: {
                entryId: tx.data!.id,
                reference: tx.data!.reference,
                category: REPORT_CATEGORY[tx.data!.type] ?? "payment",
              },
            })
          }
        />
      </View>
    </SafeAreaView>
  );
}

function Rows({ title, rows, loading }: { title: string; rows: ReceiptRow[]; loading?: boolean }) {
  return (
    <View>
      <Text className="mb-1 text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">
        {title}
      </Text>
      {rows.map(([label, value, strong], i) => (
        <View
          key={label}
          className={cn("flex-row justify-between gap-6 py-3", i > 0 && "border-t border-border")}
        >
          <Text
            className={cn(
              "text-[15px]",
              strong ? "font-semibold text-foreground" : "text-muted-foreground",
            )}
          >
            {label}
          </Text>
          <Text
            selectable
            className={cn("flex-1 text-right text-[15px]", strong ? "font-bold" : "font-medium")}
            style={{ fontVariant: ["tabular-nums"] }}
          >
            {value}
          </Text>
        </View>
      ))}
      {loading ? <Skeleton className="mt-2 h-5 w-40 self-end" /> : null}
    </View>
  );
}
