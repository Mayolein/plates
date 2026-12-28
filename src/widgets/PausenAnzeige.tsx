import { HStack, ProgressView, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import { font, foregroundStyle, frame, monospacedDigit, multilineTextAlignment, padding, tint } from '@expo/ui/swift-ui/modifiers';
import { createLiveActivity } from 'expo-widgets';

export interface PausenProps { uebung: string; naechster: string; von: number; bis: number }
/** Pausentimer auf Sperrbildschirm und Dynamic Island. iOS zählt selbst herunter, die App muss nicht laufen. */
const Anzeige = (p: PausenProps) => {
  'widget';
  const zeit = { lower: new Date(p.von), upper: new Date(p.bis) }, gelb = '#FFD60A';
  return {
    banner: (
      <VStack alignment="leading" spacing={8} modifiers={[padding({ all: 16 })]}>
        <HStack>
          <VStack alignment="leading" spacing={2}>
            <Text modifiers={[font({ size: 17, weight: 'semibold' })]}>{p.uebung}</Text>
            <Text modifiers={[font({ size: 15 }), foregroundStyle({ type: 'hierarchical', style: 'secondary' })]}>{p.naechster}</Text>
          </VStack>
          <Spacer />
          <Text timerInterval={zeit} countsDown modifiers={[font({ size: 34, weight: 'semibold', design: 'rounded' }), monospacedDigit(), multilineTextAlignment('trailing'), frame({ width: 100, alignment: 'trailing' })]} />
        </HStack>
        <ProgressView timerInterval={zeit} countsDown modifiers={[tint(gelb)]} />
      </VStack>
    ),
    compactLeading: <Text modifiers={[font({ size: 14, weight: 'semibold' }), foregroundStyle(gelb)]}>Pause</Text>,
    compactTrailing: <Text timerInterval={zeit} countsDown modifiers={[monospacedDigit(), foregroundStyle(gelb), multilineTextAlignment('trailing'), frame({ width: 44 })]} />,
    minimal: <Text timerInterval={zeit} countsDown modifiers={[monospacedDigit(), font({ size: 12 }), foregroundStyle(gelb)]} />,
    expandedLeading: <Text modifiers={[font({ size: 15, weight: 'semibold' }), padding({ leading: 6 })]}>Pause</Text>,
    expandedTrailing: <Text timerInterval={zeit} countsDown modifiers={[font({ size: 28, weight: 'semibold', design: 'rounded' }), monospacedDigit(), foregroundStyle(gelb), multilineTextAlignment('trailing'), frame({ width: 90, alignment: 'trailing' })]} />,
    expandedBottom: <Text modifiers={[font({ size: 15 }), foregroundStyle({ type: 'hierarchical', style: 'secondary' })]}>{p.uebung + ' · ' + p.naechster}</Text>,
  };
};
export const PausenAnzeige = createLiveActivity('PausenAnzeige', Anzeige);
