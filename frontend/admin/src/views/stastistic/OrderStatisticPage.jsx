import React, { useEffect, useState, useCallback, useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
// Services
import OrderService from '../../services/order.service';

/* ================== CONSTANT ================== */
const EMPTY_DATA = {
  chart: [],
  summary: {
    totalOrders: 0,
    completedOrders: 0,
    returnedOrders: 0,
    cancelledOrders: 0,
    completedAmount: 0,
    refundAmount: 0,
    netRevenue: 0,
  },
};

/* ================== COMPONENT ================== */
const OrderStatisticPage = () => {
  const now = new Date();

  const [type, setType] = useState('month');
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);

  const [data, setData] = useState(EMPTY_DATA);
  const [loading, setLoading] = useState(false);

  /* ================== FETCH ================== */
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const service = new OrderService();
      const res = await service.getOrderStatistics(type, year, month);
      const raw = res?.data || {};

      setData({
        chart: Array.isArray(raw.chart)
          ? raw.chart.map((i) => ({
              label: String(i.label),
              totalOrders: Number(i.totalOrders || 0),
              cancelledOrders: Number(i.cancelledOrders || 0),
            }))
          : [],
        summary: {
          totalOrders: Number(raw?.summary?.totalOrders || 0),
          completedOrders: Number(raw?.summary?.completedOrders || 0),
          returnedOrders: Number(raw?.summary?.returnedOrders || 0),
          cancelledOrders: Number(raw?.summary?.cancelledOrders || 0),
          completedAmount: Number(raw?.summary?.completedAmount || 0),
          refundAmount: Number(raw?.summary?.refundAmount || 0),
          platformFee: Number(raw?.summary?.platformFee || 0),
          netRevenue: Number(raw?.summary?.netRevenue || 0),
        },
      });
      console.log('Order statistics data:', raw);
    } finally {
      setLoading(false);
    }
  }, [type, year, month]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  /* ================== CHART DATA ================== */
  // Chart CHỈ hiển thị Tổng đơn hàng
  const getDaysInMonth = (year, month) => new Date(year, month, 0).getDate();

  const fullChart = useMemo(() => {
    if (type === 'month') {
      const days = getDaysInMonth(year, month);

      return Array.from({ length: days }, (_, i) => {
        const day = String(i + 1).padStart(2, '0'); // 01 → 31

        // 🔑 SO SÁNH THEO NGÀY
        const found = data.chart.find((d) => {
          const [dDay] = d.label.split('/'); // lấy DD
          return dDay === day;
        });

        return {
          label: day, // ✅ chỉ hiển thị ngày
          totalOrders: found ? found.totalOrders : 0,
          cancelledOrders: found ? found.cancelledOrders : 0,
        };
      });
    }

    // ===== type === 'year' =====
    return Array.from({ length: 12 }, (_, i) => {
      const m = String(i + 1).padStart(2, '0');
      const label = `${m}/${year}`;

      const found = data.chart.find((d) => d.label === label);

      return {
        label,
        totalOrders: found ? found.totalOrders : 0,
        cancelledOrders: found ? found.cancelledOrders : 0,
      };
    });
  }, [data.chart, type, year, month]);

  const chartValues = useMemo(
    () => fullChart.map((i) => i.totalOrders),
    [fullChart]
  );

  /* ================== CHART OPTION ================== */
  const chartOption = useMemo(
    () => ({
      grid: { left: 40, right: 16, bottom: 32, top: 16, containLabel: true },
      xAxis: {
        type: 'category',
        data: fullChart.map((i) => i.label),
      },
      yAxis: {
        type: 'value',
        minInterval: 1,
      },
      series: [
        {
          type: 'bar',
          data: chartValues,
          barWidth: '50%',
          itemStyle: {
            color: '#22c55e',
            borderRadius: [2, 2, 0, 0],
          },
        },
      ],
    }),
    [data.chart, chartValues]
  );

  /* ================== RENDER ================== */
  return (
    <div className="px-4 w-full">
      <div className="grid grid-cols-5 gap-4">
        {/* LEFT */}
        <div className="col-span-5 pt-4">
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
              Tổng đơn hàng theo {type === 'month' ? 'tháng' : 'năm'}
            </div>

            <ReactECharts option={chartOption} style={{ height: 260 }} />
          </div>
        </div>
      </div>
    </div>
  );
};

/* ================== SUB COMPONENTS ================== */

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
    <div className="flex flex-wrap justify-between gap-3 mb-4">
      <h2 className="text-lg font-semibold text-gray-700">Thống kê đơn hàng</h2>

      <div className="flex flex-wrap gap-1 text-xs">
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
  <div className="grid grid-cols-5 gap-2 mb-3">
    <StatCard label="Tổng đơn" value={data.totalOrders} loading={loading} />
    <StatCard label="Hoàn đơn" value={data.returnedOrders} loading={loading} />
    <StatCard label="Huỷ đơn" value={data.cancelledOrders} loading={loading} />
    <StatCard
      label="Tổng tiền"
      value={`${data.completedAmount.toLocaleString()} ₫`}
      loading={loading}
    />
    <StatCard
      label="Phí hoa hồng"
      value={`${data.platformFee?.toLocaleString()} ₫`}
      loading={loading}
    />
  </div>
);

const StatCard = ({ label, value, loading }) => (
  <div className="border rounded-xs p-3">
    <div className="text-xs text-gray-500">{label}</div>
    <div className="text-sm font-semibold">{loading ? '...' : value}</div>
  </div>
);

export default OrderStatisticPage;
