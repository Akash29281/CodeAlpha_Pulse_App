import React from 'react';
import { Image, Pressable, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BarChart from '../components/BarChart';
import Glass from '../components/Glass';
import Ring from '../components/Ring';
import T from '../components/T';
import Screen from '../components/Screen';
import { Header, IconBadge, IconButton } from '../components/Controls';
import { useApp } from '../store';
import { fmtNum, longDate, percentChange, stepsToKm } from '../utils';

function MiniProgress({ value }) {
  const t = useApp().theme;
  const p = Math.max(0, Math.min(1, value));
  return (
    <View style={{ height: 6, borderRadius: 3, backgroundColor: t.track, overflow: 'hidden' }}>
      <LinearGradient colors={[t.ring[0], t.ring[1]]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ width: `${p * 100}%`, height: 6, borderRadius: 3 }} />
    </View>
  );
}

function StatCard({ icon, accent, value, label, progress }) {
  return (
    <Glass style={{ flex: 1, height: 124 }} contentStyle={{ height: 122, padding: 14, justifyContent: 'space-between' }}>
      <IconBadge icon={icon} accent={accent} size={30} />
      <View>
        <T w={800} size={22} style={{ letterSpacing: -0.5 }}>
          {value}
        </T>
        <T w={600} size={12} sub>
          {label}
        </T>
      </View>
      <MiniProgress value={progress} />
    </Glass>
  );
}

export default function Home({ nav }) {
  const { theme: t, settings, today, week, weekSummary, streak, pedometerStatus, enableStepTracking } = useApp();
  const { width } = useWindowDimensions();
  const chartW = width - 40 - 36;

  const stepPct = settings.stepGoal ? today.steps / settings.stepGoal : 0;
  const stepsToGo = Math.max(0, settings.stepGoal - today.steps);
  const yesterday = week[week.length - 2];
  const vsYesterday = percentChange(today.steps, yesterday ? yesterday.steps : 0);
  const km = stepsToKm(today.steps);

  return (
    <Screen>
      <Header
        sub={longDate()}
        title="Today's Activity"
        right={
          settings.avatar ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Profile"
              onPress={() => nav.go('profile')}
              style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
              hitSlop={4}
            >
              <Image
                source={{ uri: settings.avatar }}
                style={{ width: 48, height: 48, borderRadius: 24, borderWidth: 1.5, borderColor: t.glassBorder }}
              />
            </Pressable>
          ) : (
            <IconButton icon="user" label="Profile" onPress={() => nav.go('profile')} />
          )
        }
      />

      <Glass radius={32} intensity={30} style={{ height: 224 }} contentStyle={{ height: 222, flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 20 }}>
        <Ring size={160} stroke={16} progress={stepPct} colors={t.ring} track={t.track} gid="home">
          <T w={800} size={30} style={{ letterSpacing: -1 }}>
            {fmtNum(today.steps)}
          </T>
          <T w={600} size={12} sub>
            of {fmtNum(settings.stepGoal)} steps
          </T>
        </Ring>
        <View style={{ flex: 1, gap: 6 }}>
          <T w={700} size={12} sub style={{ textTransform: 'uppercase', letterSpacing: 0.6 }}>
            Daily goal
          </T>
          <T w={800} size={36} style={{ letterSpacing: -1, lineHeight: 40 }}>
            {Math.round(stepPct * 100)}%
          </T>
          <T w={500} size={13} sub>
            {stepsToGo > 0 ? `${fmtNum(stepsToGo)} steps to go` : 'Goal reached'}
          </T>
          {vsYesterday !== null && (
            <View style={{ alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12, backgroundColor: t.accent.mint.bg }}>
              <T w={700} size={11} color={t.accent.mint.fg}>
                {vsYesterday >= 0 ? '+' : ''}
                {vsYesterday}% vs yesterday
              </T>
            </View>
          )}
          {pedometerStatus === 'active' && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 }}>
              <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: t.accent.mint.fg }} />
              <T w={600} size={11} color={t.accent.mint.fg}>
                Live step tracking
              </T>
            </View>
          )}
          {pedometerStatus === 'denied' && (
            <Pressable accessibilityRole="button" onPress={enableStepTracking} style={{ alignSelf: 'flex-start', marginTop: 2 }}>
              <T w={700} size={11} color={t.primary}>
                Enable live steps
              </T>
            </Pressable>
          )}
        </View>
      </Glass>

      <View style={{ flexDirection: 'row', gap: 12 }}>
        <StatCard icon="flame" accent="pink" value={fmtNum(today.kcal)} label="kcal burned" progress={today.kcal / settings.kcalGoal} />
        <StatCard icon="dumbbell" accent="violet" value={fmtNum(today.minutes)} label="min active" progress={today.minutes / settings.minGoal} />
        <StatCard icon="route" accent="mint" value={km.toFixed(1)} label="km (est.)" progress={stepPct} />
      </View>

      <Glass radius={28} contentStyle={{ padding: 18 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <T w={700} size={16}>
            This week
          </T>
          <T w={600} size={12} sub>
            Avg {fmtNum(weekSummary.avgSteps)} steps
          </T>
        </View>
        <BarChart data={week.map((d) => ({ value: d.steps, label: d.label }))} goal={settings.stepGoal} height={100} width={chartW} />
      </Glass>

      <Glass radius={22} bg={t.glass} contentStyle={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14 }}>
        <IconBadge icon="flame" accent="pink" size={40} />
        <View style={{ flex: 1 }}>
          <T w={700} size={15}>
            {streak > 0 ? `${streak}-day streak` : 'Start your streak'}
          </T>
          <T w={500} size={12} sub>
            {streak === 0
              ? 'Log steps or a workout with the + button'
              : stepsToGo > 0
              ? `${fmtNum(stepsToGo)} steps left to hit today's goal`
              : "You hit today's step goal"}
          </T>
        </View>
      </Glass>
    </Screen>
  );
}
