import React from 'react';
import { View, Image, Text, StyleSheet, Dimensions } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { Capture, LayoutJSON } from '../../types';

interface CollageViewProps {
  captures: Capture[];
  layoutJson: LayoutJSON | null;
}

const GAP = 1;
const HERO_HEIGHT = 200;
const ROW_HEIGHT = 140;

export function CollageView({ captures, layoutJson }: CollageViewProps): React.JSX.Element {
  const { theme } = useTheme();

  const photosWithUrl = captures.filter((c) => c.raw_url);

  if (photosWithUrl.length === 0) {
    return (
      <View style={[styles.emptyContainer, { backgroundColor: theme.surface }]}>
        <Text style={[styles.emptyText, { color: theme.textMuted }]}>
          No photos yet
        </Text>
      </View>
    );
  }

  const ordered = orderCaptures(photosWithUrl, layoutJson);

  const hero = ordered[0];
  const row2Left = ordered[1];
  const row2TopRight = ordered[2];
  const row2BottomRight = ordered[3];
  const row3TopLeft = ordered[4];
  const row3BottomLeft = ordered[5];
  const row3Right = ordered[6];

  return (
    <View style={styles.container}>
      {/* Row 1: Hero */}
      {hero && (
        <Tile
          capture={hero}
          style={styles.hero}
          theme={theme}
        />
      )}

      {/* Row 2: Big left + two small stacked right */}
      {row2Left && (
        <View style={[styles.row, { marginTop: GAP }]}>
          <Tile
            capture={row2Left}
            style={styles.bigLeft}
            theme={theme}
          />
          {(row2TopRight || row2BottomRight) && (
            <View style={[styles.stackRight, { marginLeft: GAP }]}>
              {row2TopRight && (
                <Tile
                  capture={row2TopRight}
                  style={styles.stackItem}
                  theme={theme}
                />
              )}
              {row2BottomRight && (
                <Tile
                  capture={row2BottomRight}
                  style={[styles.stackItem, { marginTop: GAP }]}
                  theme={theme}
                />
              )}
            </View>
          )}
        </View>
      )}

      {/* Row 3: Two small stacked left + Big right */}
      {(row3TopLeft || row3Right) && (
        <View style={[styles.row, { marginTop: GAP }]}>
          {(row3TopLeft || row3BottomLeft) && (
            <View style={styles.stackLeft}>
              {row3TopLeft && (
                <Tile
                  capture={row3TopLeft}
                  style={styles.stackItem}
                  theme={theme}
                />
              )}
              {row3BottomLeft && (
                <Tile
                  capture={row3BottomLeft}
                  style={[styles.stackItem, { marginTop: GAP }]}
                  theme={theme}
                />
              )}
            </View>
          )}
          {row3Right && (
            <Tile
              capture={row3Right}
              style={[styles.bigRight, { marginLeft: GAP }]}
              theme={theme}
            />
          )}
        </View>
      )}
    </View>
  );
}

function orderCaptures(captures: Capture[], layoutJson: LayoutJSON | null): Capture[] {
  if (!layoutJson) {
    return captures;
  }

  const byId = new Map(captures.map((c) => [c.id, c]));
  const result: Capture[] = [];

  const hero = byId.get(layoutJson.hero_capture_id);
  if (hero) {
    result.push(hero);
    byId.delete(hero.id);
  }

  for (const id of layoutJson.supporting_capture_ids) {
    const cap = byId.get(id);
    if (cap) {
      result.push(cap);
      byId.delete(cap.id);
    }
  }

  for (const remaining of byId.values()) {
    result.push(remaining);
  }

  return result;
}

interface TileProps {
  capture: Capture;
  style: object | object[];
  theme: ReturnType<typeof useTheme>['theme'];
}

function Tile({ capture, style, theme }: TileProps): React.JSX.Element {
  const label =
    capture.extracted_data?.caption ||
    capture.extracted_data?.activity ||
    '';

  return (
    <View style={[styles.tile, ...(Array.isArray(style) ? style : [style])]}>
      <Image
        source={{ uri: capture.raw_url! }}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
      />
      {label.length > 0 && (
        <View style={styles.labelOverlay}>
          <Text style={styles.labelText} numberOfLines={1}>
            {label}
          </Text>
        </View>
      )}
    </View>
  );
}

const screenWidth = Dimensions.get('window').width;

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  emptyContainer: {
    height: HERO_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 13,
  },
  hero: {
    width: '100%',
    height: HERO_HEIGHT,
  },
  row: {
    flexDirection: 'row',
    height: ROW_HEIGHT,
  },
  bigLeft: {
    width: '60%',
    height: '100%',
  },
  bigRight: {
    width: '60%',
    height: '100%',
  },
  stackRight: {
    flex: 1,
    height: '100%',
  },
  stackLeft: {
    width: '40%',
    height: '100%',
  },
  stackItem: {
    flex: 1,
  },
  tile: {
    overflow: 'hidden',
    borderRadius: 0,
  },
  labelOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.45)',
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  labelText: {
    color: '#FFFFFF',
    fontSize: 9,
  },
});
