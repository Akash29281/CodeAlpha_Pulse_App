import React, { useMemo, useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import BarChart from '../components/BarChart';
import Glass from '../components/Glass';
import T from '../components/T';
import Screen from '../components/Screen';
import { Header, IconBadge, Segmented } from '../components/Controls';
import { useApp } from '../store';
import { buildSeries, fmtNum, percentChange, rangeLabel, summarize, weekdayLong } from '../utils';

function Tile({ label, value, unit }) {
  return (
    <Glass style={{ width: '48.5%', height: 96 }} contentStyle={{ height: 94, paddingHorizontal: 16, paddingVertical: 14, justifyContent: 'space-between' }}>
      <T w={600} size={12} sub>
        {label}
      </T>
      <T w={800} size={24} style={{ letterSpacing: -0.5 }}>
        {value}{' '}
        {!!unit && (
          <T w={600} size={12} sub>
            {unit}
          </T>
        )}
      </T>
    </Glass>
  );
}

export default function Progress() {
  const { theme: t, settings, workouts, steps } = useApp();
  const { width } = useWindowDimensions();
  const [range, setRange] = useState('week');
  const n = range === 'week' ? 7 : 30;
  const chartW = width - 40 - 36;

  const { series, sum, prevSum } = useMemo(() => {
    const both = buildSeries(n * 2, workouts, steps);
    const cur = both.slice(n);
    return { series: cur, sum: summarize(cur), prevSum: summarize(both.slice(0, n)) };
  }, [n, workouts, steps]);

  const change = percentChange(sum.steps, prevSum.steps);
  const periodWord = range === 'week' ? 'week' : 'month';
  const data = series.map((d, i) => ({
    value: d.steps,
    label: range === 'week' ? d.label : (n - 1 - i) % 5 === 0 ? String(d.dayOfMonth) : '',
  }));

  let insight;
  if (sum.steps === 0 && prevSum.steps === 0) {
    insight = 'Log steps and workouts with the + button to see your trends here.';
  } else if (change === null) {
    insight = `Nice start. You've logged ${fmtNum(sum.steps)} steps this ${periodWord}.`;
  } else {
    insight = `You're ${change >= 0 ? 'up' : 'down'} ${Math.abs(change)}% on last ${periodWord}.`;
  }
  if (sum.bestDay) {
    insight += range === 'week' ? ` Best day: ${weekdayLong(sum.bestDay.key)}.` : ` Best day: ${fmtNum(sum.bestDay.steps)} steps.`;
  }

  return (
    <Screen>
      <Header sub={rangeLabel(n)} title="Progress" />

      <Segmented
        options={[
          { key: 'week', label: 'Week' },
          { key: 'month', label: 'Month' },
        ]}
        value={range}
        onChange={setRange}
      />

      <Glass radius={28} contentStyle={{ padding: 18 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 }}>
          <T w={700} size={16}>
            Steps per day
          </T>
          <T w={600} size={12} sub>
            Avg {fmtNum(sum.avgSteps)}
          </T>
        </View>
        <BarChart data={data} goal={settings.stepGoal} goalLabel={`Goal ${fmtNum(settings.stepGoal / 1000)}k`} height={110} gap={range === 'week' ? 10 : 3} width={chartW} />
      </Glass>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 }}>
        <Tile label="Total steps" value={fmtNum(sum.steps)} />
        <Tile label="Calories burned" value={fmtNum(sum.kcal)} unit="kcal" />
        <Tile label="Workouts" value={String(sum.workouts)} unit={range === 'week' ? `of ${settings.weeklyGoal} goal` : ''} />
        <Tile label="Active time" value={fmtNum(sum.minutes)} unit="min" />
      </View>

      <Glass radius={22} bg={t.glass} contentStyle={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, minHeight: 60 }}>
        <IconBadge icon="trend" accent="mint" size={36} />
        <T w={600} size={13} style={{ flex: 1, lineHeight: 18 }}>
          {insight}
        </T>
      </Glass>
    </Screen>
  );
}
