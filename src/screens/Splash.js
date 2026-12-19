import React, { useEffect } from 'react';
import { View } from 'react-native';
import Backdrop from '../components/Backdrop';
import Glass from '../components/Glass';
import Icon from '../components/Icon';
import Ring from '../components/Ring';
import T from '../components/T';
import { PrimaryButton } from '../components/Controls';
import { Footer } from '../components/Screen';
import { useApp } from '../store';

export default function Splash({ nav }) {
  const { settings, theme: t } = useApp();

  // Returning users go straight in after a short beat.
  useEffect(() => {
    if (!settings.onboarded) return undefined;
    const id = setTimeout(() => nav.reset('home'), 900);
    return () => clearTimeout(id);
  }, [settings.onboarded, nav]);

  return (
    <View style={{ flex: 1 }}>
      <Backdrop />
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 22, paddingBottom: 80 }}>
        <Glass radius={40} intensity={40} strong style={{ width: 128, height: 128 }} contentStyle={{ width: 128, height: 128, alignItems: 'center', justifyContent: 'center' }}>
          <Ring size={84} stroke={9} progress={0.75} colors={t.ring} track={t.track} gid="logo">
            <Icon name="pulse" size={84} color={t.primary} stroke={4} />
          </Ring>
        </Glass>
        <View style={{ alignItems: 'center', gap: 8 }}>
          <T w={800} size={44} style={{ letterSpacing: -1.5 }}>
            Pulse
          </T>
          <T w={500} size={16} sub>
            Move a little. Track a lot.
          </T>
        </View>
      </View>
      {!settings.onboarded && (
        <Footer>
          <View style={{ gap: 16, alignItems: 'center' }}>
            <PrimaryButton label="Get started" onPress={() => nav.go('onboarding')} style={{ alignSelf: 'stretch' }} />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Icon name="lock" size={16} color={t.sub} stroke={2} />
              <T w={500} size={13} sub>
                Your data stays on your device
              </T>
            </View>
          </View>
        </Footer>
      )}
    </View>
  );
}
