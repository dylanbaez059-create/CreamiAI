import { CameraView, type BarcodeScanningResult, useCameraPermissions } from "expo-camera";
import { Camera, Crown, Link, ScanBarcode, ScanLine, ShieldCheck, Sparkles, Tags } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";

import { useAuthSession } from "@/auth/AuthSessionProvider";
import { GlassCard } from "@/components/GlassCard";
import { ProgressBar } from "@/components/ProgressBar";
import { SectionHeader } from "@/components/SectionHeader";
import { Screen } from "@/components/Screen";
import { Text } from "@/components/Text";
import { TrustBadge } from "@/components/TrustBadge";
import type { NutritionImport, ScanMode } from "@/domain/scanner";
import { PremiumGuard } from "@/features/premium/PremiumGuard";
import { trackEvent } from "@/services/analytics/analyticsClient";
import { syncFridgeItem } from "@/services/cloud/inventorySync";
import { scheduleIngredientExpirationReminder } from "@/services/notifications/reminders";
import { scanFrame } from "@/services/scanner/scanClient";
import { buildNutritionWarnings, expirationLabel } from "@/services/scanner/nutritionSafety";
import { getFridgeInventory, saveScanToFridge, type FridgeInventoryItem } from "@/services/storage/fridgeInventory";
import { useCreamiTheme } from "@/theme/ThemeProvider";

const scanModes: Array<{ mode: ScanMode; icon: typeof Tags }> = [
  { mode: "ingredients", icon: Tags },
  { mode: "nutrition label", icon: ScanLine },
  { mode: "barcode", icon: ScanBarcode },
  { mode: "recipe link", icon: Link }
];

export function SmartFridgeScreen() {
  const theme = useCreamiTheme();
  const { cloudUserId } = useAuthSession();
  const cameraRef = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [mode, setMode] = useState<ScanMode>("ingredients");
  const [scanStatus, setScanStatus] = useState("Point the scanner at your fridge or label.");
  const [confidence, setConfidence] = useState(0);
  const [scanResult, setScanResult] = useState<NutritionImport | null>(null);
  const [inventory, setInventory] = useState<FridgeInventoryItem[]>([]);
  const [barcodeValue, setBarcodeValue] = useState("");
  const [visibleText, setVisibleText] = useState("");

  useEffect(() => {
    getFridgeInventory().then(setInventory).catch(() => undefined);
  }, []);

  async function onScan() {
    try {
      setScanStatus("Scanning with Smart Fridge...");
      const photo = permission?.granted ? await cameraRef.current?.takePictureAsync({ base64: true, quality: 0.72, skipProcessing: true }) : undefined;
      if (!photo?.base64 && !barcodeValue.trim() && !visibleText.trim()) {
        setScanStatus("Enable the camera or enter visible label text before scanning.");
        return;
      }
      const result = await scanFrame({
        mode,
        imageUri: photo?.uri,
        imageBase64: photo?.base64,
        imageMimeType: photo?.base64 ? "image/jpeg" : undefined,
        barcode: barcodeValue.trim() || undefined,
        visibleText: visibleText.trim() || undefined
      });
      setScanResult(result);
      setConfidence(Math.round(result.confidence * 100));
      setScanStatus(`${result.productName} detected with ${Math.round(result.confidence * 100)}% confidence.`);
      await trackEvent("scanner_result_reviewed", {
        mode,
        confidence: Math.round(result.confidence * 100),
        allergenCount: result.allergens.length,
        warningCount: result.warnings.length,
        source: result.source
      });
    } catch {
      setScanStatus("Scanner service is unavailable. Check Smart Scanner proxy setup before production testing.");
    }
  }

  function onBarcodeScanned(result: BarcodeScanningResult) {
    if (mode !== "barcode" || !result.data || result.data === barcodeValue) {
      return;
    }

    setBarcodeValue(result.data);
    setScanStatus(`Barcode detected: ${result.data.slice(0, 24)}${result.data.length > 24 ? "..." : ""}`);
  }

  async function saveScan() {
    if (!scanResult) {
      return;
    }

    const saved = await saveScanToFridge(scanResult);
    setInventory(await getFridgeInventory());
    await Promise.all(saved.map((item) => cloudUserId ? syncFridgeItem(cloudUserId, item).catch(() => undefined) : Promise.resolve()));
    const reminders = await Promise.all(saved.map((item) => scheduleIngredientExpirationReminder(item).catch(() => null)));
    const reminderCount = reminders.filter(Boolean).length;
    setScanStatus(`${saved.length} ingredient${saved.length === 1 ? "" : "s"} saved to Smart Fridge.${reminderCount ? ` ${reminderCount} expiration reminder${reminderCount === 1 ? "" : "s"} scheduled.` : ""}`);
  }

  return (
    <Screen>
      <View style={styles.content}>
        <View>
          <Text variant="title">Smart Fridge</Text>
          <Text muted>Paid scanner for turning your fridge into Ninja Creami recipes.</Text>
        </View>

        <GlassCard>
          <View style={styles.row}>
            <Crown size={21} color={theme.colors.gold} />
            <View style={styles.fill}>
              <Text variant="section">$8/month Smart Fridge</Text>
              <Text muted>Scan ingredients, labels, and barcodes. Review results before anything is saved.</Text>
            </View>
          </View>
        </GlassCard>

        <View style={styles.modeGrid}>
          {scanModes.map((item) => {
            const active = item.mode === mode;
            const Icon = item.icon;
            return (
              <Pressable
                key={item.mode}
                onPress={() => {
                  setMode(item.mode);
                  trackEvent("scanner_mode_selected", { mode: item.mode }).catch(() => undefined);
                }}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                accessibilityLabel={`Scan mode ${item.mode}`}
                style={[styles.modeButton, { backgroundColor: active ? theme.colors.primary : theme.colors.elevated, borderColor: theme.colors.line }]}
              >
                <Icon size={16} color={active ? theme.colors.canvas : theme.colors.primary} />
                <Text variant="caption" style={{ color: active ? theme.colors.canvas : theme.colors.ink }}>
                  {item.mode}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <PremiumGuard feature="Unlimited fridge scans">
          <View style={[styles.cameraFrame, { borderColor: theme.colors.line, backgroundColor: theme.colors.elevated }]}>
            {permission?.granted ? (
              <CameraView
                ref={cameraRef}
                style={StyleSheet.absoluteFill}
                facing="back"
                onBarcodeScanned={mode === "barcode" ? onBarcodeScanned : undefined}
                barcodeScannerSettings={{ barcodeTypes: ["ean13", "ean8", "upc_a", "upc_e", "code128", "code39", "qr"] }}
              />
            ) : (
              <View style={styles.cameraEmpty}>
                <Camera size={46} color={theme.colors.primary} />
                <Text variant="section">Camera access</Text>
                <Text muted style={styles.centered}>
                  CreamiAI uses the camera only when you open scanner features.
                </Text>
                <Pressable onPress={requestPermission} style={[styles.permissionButton, { backgroundColor: theme.colors.primary }]}>
                  <Text variant="label" style={{ color: theme.colors.canvas }}>
                    Enable scanner
                  </Text>
                </Pressable>
              </View>
            )}
            <View style={[styles.scanBar, { backgroundColor: theme.colors.mint }]} />
          </View>

          <View style={[styles.manualPanel, { borderColor: theme.colors.line, backgroundColor: theme.colors.elevated }]}>
            <Text variant="label" muted>
              Backup scanner input
            </Text>
            <TextInput
              value={barcodeValue}
              onChangeText={setBarcodeValue}
              placeholder="Barcode number if the camera misses it"
              placeholderTextColor={theme.colors.muted}
              autoCapitalize="none"
              keyboardType="numbers-and-punctuation"
              style={[styles.input, { color: theme.colors.ink, borderColor: theme.colors.line }]}
            />
            <TextInput
              value={visibleText}
              onChangeText={setVisibleText}
              placeholder="Visible label text, ingredients, or nutrition facts"
              placeholderTextColor={theme.colors.muted}
              multiline
              style={[styles.input, styles.textArea, { color: theme.colors.ink, borderColor: theme.colors.line }]}
            />
          </View>

          <Pressable
            onPress={onScan}
            accessibilityRole="button"
            accessibilityLabel={`Scan ${mode}`}
            accessibilityHint="Starts the selected Smart Fridge scanner mode."
            style={[styles.scanButton, { backgroundColor: theme.colors.primary }]}
          >
            <Text variant="label" style={{ color: theme.colors.canvas }}>
              Scan {mode}
            </Text>
          </Pressable>
        </PremiumGuard>

        <GlassCard>
          <SectionHeader title="Review scan" subtitle="Save only after checking the result." icon={Sparkles} />
          {confidence > 0 ? <ProgressBar label="Scan confidence" value={confidence} max={100} suffix="%" /> : null}
          {scanResult ? (
            <View style={[styles.resultPanel, { borderColor: theme.colors.line }]}>
              <Text variant="label" muted>
                {scanResult.source} result
              </Text>
              <Text variant="section">{scanResult.productName}</Text>
              <Text muted>
                {scanResult.nutrition.calories} calories - {scanResult.nutrition.protein}g protein - {expirationLabel(scanResult.expiresOn)}
              </Text>
              {scanResult.ingredients.map((ingredient) => (
                <View key={`${ingredient.name}-${ingredient.amount}`} style={styles.ingredientRow}>
                  <Text>{ingredient.name}</Text>
                  <Text muted>{ingredient.amount}</Text>
                </View>
              ))}
              {buildNutritionWarnings(scanResult).map((warning) => (
                <Text key={warning} muted>
                  {warning}
                </Text>
              ))}
              <Pressable onPress={saveScan} style={[styles.saveButton, { backgroundColor: theme.colors.primary }]}>
                <Text variant="label" style={{ color: theme.colors.canvas }}>
                  Save to fridge
                </Text>
              </Pressable>
            </View>
          ) : <Text muted>No scan to review yet. Capture a label, barcode, or ingredient list above.</Text>}
          <View style={styles.trustRow}>
            <TrustBadge icon={ShieldCheck} label="User-reviewed before saving" />
            <TrustBadge icon={Camera} label="Camera on demand" tone="gold" />
            <TrustBadge icon={Sparkles} label="Expiration reminders" tone="berry" />
          </View>
          <Text muted>{scanStatus}</Text>
        </GlassCard>

        {inventory.length > 0 && (
          <GlassCard>
            <SectionHeader title="Owned ingredients" subtitle="Used by Grocery Mode to hide items already in your fridge." />
            {inventory.slice(0, 6).map((item) => (
              <View key={`${item.id}-${item.savedAt}`} style={styles.ingredientRow}>
                <Text>{item.name}</Text>
                <Text muted>{item.expiresOn ? expirationLabel(item.expiresOn) : item.amount}</Text>
              </View>
            ))}
          </GlassCard>
        )}

      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 20
  },
  cameraFrame: {
    height: 320,
    borderWidth: 1,
    borderRadius: 30,
    overflow: "hidden"
  },
  modeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  },
  modeButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 9
  },
  scanButton: {
    alignItems: "center",
    borderRadius: 18,
    paddingVertical: 13
  },
  manualPanel: {
    borderWidth: 1,
    borderRadius: 20,
    gap: 10,
    padding: 14
  },
  input: {
    borderWidth: 1,
    borderRadius: 16,
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    paddingHorizontal: 12,
    paddingVertical: 10
  },
  textArea: {
    minHeight: 84,
    textAlignVertical: "top"
  },
  cameraEmpty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: 22
  },
  centered: {
    textAlign: "center"
  },
  permissionButton: {
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 12
  },
  scanBar: {
    position: "absolute",
    left: 22,
    right: 22,
    top: "50%",
    height: 2,
    opacity: 0.9
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8
  },
  fill: {
    flex: 1
  },
  ingredientRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 7
  },
  trustRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  },
  resultPanel: {
    borderWidth: 1,
    borderRadius: 18,
    gap: 5,
    padding: 12
  },
  saveButton: {
    alignItems: "center",
    borderRadius: 16,
    marginTop: 6,
    paddingVertical: 11
  }
});
