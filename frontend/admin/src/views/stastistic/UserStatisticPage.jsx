import React, { useEffect, useState, useCallback, useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import UserService from '../../services/user.service';

const EMPTY_DATA = {
  chart: [],
  summary: {
    totalUsers: 0,
    activeUsers: 0,
    inactiveUsers: 0,
    bannedUsers: 0,
  },
};

const UserStatisticPage = () => {
  const now = new Date();
  const [type, setType] = useState('month');
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [data, setData] = useState(EMPTY_DATA);
  const [loading, setLoading] = useState(false);

  /* ================= FETCH DATA ================= */
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const userService = new UserService();
      const res = await userService.getUserStatistics({ type, year, month });
      console.log('User statistics response:', res);
      const raw = res?.data || EMPTY_DATA;

      /* ===== Normalize chart (fill missing labels) ===== */
      let labels = [];

      if (type === 'month') {
        const days = new Date(year, month, 0).getDate();
        labels = Array.from({ length: days }, (_, i) => String(i + 1));
      }

      if (type === 'year') {
        labels = Array.from(
          { length: 12 },
          (_, i) => `${String(i + 1).padStart(2, '0')}/${year}`
        );
      }

      const map = new Map();
      raw.chart.forEach((i) => map.set(i.label, i));

      const normalizedChart = labels.map((label) => ({
        label,
        totalUsers: map.get(label)?.totalUsers || 0,
        activeUsers: map.get(label)?.activeUsers || 0,
        bannedUsers: map.get(label)?.bannedUsers || 0,
      }));

      setData({
        summary: raw.summary,
        chart: normalizedChart,
      });
    } finally {
      setLoading(false);
    }
  }, [type, year, month]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  /* ================= CHART ================= */
  const chartOption = useMemo(
    () => ({
      tooltip: { trigger: 'axis' },
      legend: { top: 0 },
      grid: { left: 40, right: 16, bottom: 32, top: 32, containLabel: true },
      xAxis: { type: 'category', data: data.chart.map((i) => i.label) },
      yAxis: { type: 'value', minInterval: 1 },
      series: [
        {
          name: 'Tổng user',
          type: 'bar',
          data: data.chart.map((i) => i.totalUsers),
          itemStyle: { color: '#22c55e' },
        },
        {
          name: 'Hoạt động',
          type: 'bar',
          data: data.chart.map((i) => i.activeUsers),
          itemStyle: { color: '#3b82f6' },
        },
        {
          name: 'Bị cấm',
          type: 'bar',
          data: data.chart.map((i) => i.bannedUsers),
          itemStyle: { color: '#ef4444' },
        },
      ],
    }),
    [data.chart]
  );

  return (
    <div className="px-4 w-full">
      <Header
        type={type}
        year={year}
        month={month}
        onTypeChange={setType}
        onYearChange={setYear}
        onMonthChange={setMonth}
      />

      <Summary data={data.summary} loading={loading} />

      <div className="bg-white border rounded-xs p-3">
        <div className="font-medium mb-1">
          Thống kê người dùng theo {type === 'month' ? 'tháng' : 'năm'}
        </div>
        <ReactECharts option={chartOption} style={{ height: 300 }} />
      </div>
    </div>
  );
};

const Header = ({
  type,
  year,
  month,
  onTypeChange,
  onYearChange,
  onMonthChange,
}) => {
  const years = Array.from(
    { length: 6 },
    (_, i) => new Date().getFullYear() - i
  );

  return (
    <div className="flex justify-between items-center mb-4">
      <h2 className="text-lg font-semibold text-gray-700">
        Thống kê người dùng
      </h2>

      <div className="flex gap-1 text-xs">
        {['month', 'year'].map((t) => (
          <button
            key={t}
            onClick={() => onTypeChange(t)}
            className={`px-3 py-1 rounded-xs ${
              type === t ? 'bg-green-500 text-white' : 'bg-gray-100'
            }`}
          >
            Theo {t === 'month' ? 'tháng' : 'năm'}
          </button>
        ))}

        <select
          value={year}
          onChange={(e) => onYearChange(Number(e.target.value))}
          className="border px-2 py-1 rounded-xs"
        >
          {years.map((y) => (
            <option key={y} value={y}>
              Năm {y}
            </option>
          ))}
        </select>

        {type === 'month' && (
          <select
            value={month}
            onChange={(e) => onMonthChange(Number(e.target.value))}
            className="border px-2 py-1 rounded-xs"
          >
            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
              <option key={m} value={m}>
                Tháng {m}
              </option>
            ))}
          </select>
        )}
      </div>
    </div>
  );
};

const Summary = ({ data, loading }) => (
  <div className="grid grid-cols-4 gap-2 mb-4">
    <Stat label="Tổng user" value={data.totalUsers} loading={loading} />
    <Stat label="Hoạt động" value={data.activeUsers} loading={loading} />
    <Stat
      label="Không hoạt động"
      value={data.inactiveUsers}
      loading={loading}
    />
    <Stat label="Bị cấm" value={data.bannedUsers} loading={loading} />
  </div>
);

const Stat = ({ label, value, loading }) => (
  <div className="border rounded-xs p-3">
    <div className="text-xs text-gray-500">{label}</div>
    <div className="text-sm font-semibold">{loading ? '...' : value}</div>
  </div>
);

export default UserStatisticPage;
