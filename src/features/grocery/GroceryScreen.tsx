import { useFocusEffect } from "@react-navigation/native";
import { Check, Clock, Refrigerator, RotateCcw, ShoppingBasket } from "lucide-react-native";
import { useCallback, useMemo, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { useAuthSession } from "@/auth/AuthSessionProvider";
import { GlassCard } from "@/components/GlassCard";
import { TrustBadge } from "@/components/TrustBadge";
import { Screen } from "@/components/Screen";
import { Text } from "@/components/Text";
import { grocerySeed } from "@/data/recipes";
import type { FridgeInventoryItem } from "@/services/storage/fridgeInventory";
import { getFridgeInventory, ingredientMatchesOwned } from "@/services/storage/fridgeInventory";
import { syncGroceryItem } from "@/services/cloud/inventorySync";
import { getGroceryItems, saveGroceryItems } from "@/services/storage/groceryList";
import { useCreamiTheme } from "@/theme/ThemeProvider";

export function GroceryScreen() {
  const theme = useCreamiTheme();
  const { cloudUserId } = useAuthSession();
  const [items, setItems] = useState(grocerySeed);
  const [ownedItems, setOwnedItems] = useState<FridgeInventoryItem[]>([]);
  const visibleItems = useMemo(() => items.filter((item) => !ownedItems.some((owned) => ingredientMatchesOwned(item.name, owned.name))), [items, ownedItems]);
  const removedItems = useMemo(() => items.filter((item) => ownedItems.some((owned) => ingredientMatchesOwned(item.name, owned.name))), [items, ownedItems]);
  const aisles = Array.from(new Set(visibleItems.map((item) => item.aisle)));

  useFocusEffect(
    useCallback(() => {
      let active = true;
      Promise.all([getFridgeInventory(), getGroceryItems()])
        .then(([inventory, savedItems]) => {
          if (active) {
            setOwnedItems(inventory);
            setItems(savedItems);
          }
        })
        .catch(() => undefined);

      return () => {
        active = false;
      };
    }, [])
  );

  function toggleItem(itemId: string) {
    setItems((current) => {
      const nextItems = current.map((candidate) => {
        if (candidate.id !== itemId) return candidate;
        const next = { ...candidate, checked: !candidate.checked };
        if (cloudUserId) syncGroceryItem(cloudUserId, next).catch(() => undefined);
        return next;
      });
      saveGroceryItems(nextItems).catch(() => undefined);
      return nextItems;
    });
  }

  function resetCheckedItems() {
    setItems((current) => {
      const next = current.map((item) => ({ ...item, checked: false }));
      saveGroceryItems(next).catch(() => undefined);
      return next;
    });
  }

  return (
    <Screen>
      <View>
        <Text variant="title">Grocery</Text>
        <Text muted>Sorted by aisle and synced with Smart Fridge inventory.</Text>
      </View>

      <GlassCard>
        <View style={styles.row}>
          <ShoppingBasket size={22} color={theme.colors.primary} />
          <View>
            <Text variant="section">This week's pint plan</Text>
            <Text muted>{visibleItems.filter((item) => !item.checked).length} ingredients left to buy - {removedItems.length} already owned</Text>
          </View>
        </View>
        <View style={styles.badges}>
          <TrustBadge icon={Clock} label="Expiration-aware" tone="gold" />
          <TrustBadge icon={Refrigerator} label="Fridge items removed automatically" />
        </View>
        {items.some((item) => item.checked) ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Reset checked grocery items" onPress={resetCheckedItems} style={[styles.resetButton, { borderColor: theme.colors.line }]}>
            <RotateCcw size={16} color={theme.colors.primary} />
            <Text variant="label">Reset checkoffs</Text>
          </Pressable>
        ) : null}
      </GlassCard>

      {removedItems.length > 0 && (
        <GlassCard>
          <View style={styles.row}>
            <Refrigerator size={21} color={theme.colors.primary} />
            <View style={styles.itemText}>
              <Text variant="section">Already in your fridge</Text>
              <Text muted>Hidden from the shopping list based on reviewed Smart Fridge scans.</Text>
            </View>
          </View>
          {removedItems.map((item) => (
            <View key={item.id} style={styles.removedItem}>
              <Text>{item.name}</Text>
              <Text muted>{item.amount}</Text>
            </View>
          ))}
        </GlassCard>
      )}

      {aisles.map((aisle) => (
        <GlassCard key={aisle}>
          <Text variant="section">{aisle}</Text>
          {visibleItems
            .filter((item) => item.aisle === aisle)
            .map((item) => (
              <Pressable
                key={item.id}
                onPress={() => toggleItem(item.id)}
                accessibilityRole="checkbox"
                accessibilityLabel={`${item.name}, ${item.amount}`}
                accessibilityState={{ checked: item.checked }}
                style={styles.item}
              >
                <View style={[styles.check, { borderColor: theme.colors.line, backgroundColor: item.checked ? theme.colors.primary : "transparent" }]}>
                  {item.checked && <Check size={14} color={theme.colors.canvas} />}
                </View>
                <View style={styles.itemText}>
                  <Text style={item.checked && styles.checked}>{item.name}</Text>
                  <Text muted>{item.amount}</Text>
                </View>
              </Pressable>
          ))}
        </GlassCard>
      ))}
      {visibleItems.length === 0 && (
        <GlassCard>
          <Text variant="section">Shopping list cleared</Text>
          <Text muted>Everything in this pint plan is already covered by Smart Fridge or checked off.</Text>
        </GlassCard>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10
  },
  check: {
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderRadius: 12
  },
  itemText: {
    flex: 1
  },
  badges: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    paddingTop: 12
  },
  checked: {
    textDecorationLine: "line-through",
    opacity: 0.55
  },
  removedItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 8
  },
  resetButton: {
    alignSelf: "flex-start",
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: 8,
    marginTop: 12,
    paddingHorizontal: 12
  }
});
