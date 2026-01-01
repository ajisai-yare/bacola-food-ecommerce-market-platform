import React, { useEffect, useState, useCallback, useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import ProductService from '../../services/product.service';
import ProductStatisticPanel from '../../components/statistic/ProductStatisticPanel';

const EMPTY_DATA = {
  chart: [],
  summary: { totalProducts: 0, totalSold: 0 },
  topProducts: [],
  reviews: { totalReviews: 0, totalReviewedProducts: 0 },
};

const ProductStatisticPage = () => {
  const now = new Date();
  const [type, setType] = useState('month');
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [data, setData] = useState(EMPTY_DATA);
  const [loading, setLoading] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const service = new ProductService();
      const res = await service.getStatisticProducts({ type, year, month });
      const raw = res?.data || {};

      // Chuẩn hóa chart: điền 0 cho những ngày/tháng không có dữ liệu
      let chartLabels = [];
      if (type === 'month') {
        const daysInMonth = new Date(year, month, 0).getDate();
        chartLabels = Array.from({ length: daysInMonth }, (_, i) =>
          String(i + 1)
        );
      } else if (type === 'year') {
        chartLabels = Array.from({ length: 12 }, (_, i) => String(i + 1));
      }

      const chartDataMap = new Map();
      (raw.chart || []).forEach((i) =>
        chartDataMap.set(String(i.label), Number(i.totalSold || 0))
      );
      const chartValues = chartLabels.map(
        (label) => chartDataMap.get(label) || 0
      );

      setData({
        chart: chartLabels.map((label, idx) => ({
          label,
          totalSold: chartValues[idx],
        })),
        summary: {
          totalProducts: Number(raw?.summary?.totalProducts || 0),
          totalSold: Number(raw?.summary?.totalSold || 0),
        },
        topProducts: raw.topProducts || [],
        reviews: {
          totalReviews: Number(raw?.reviews?.totalReviews || 0),
          totalReviewedProducts: Number(
            raw?.reviews?.totalReviewedProducts || 0
          ),
        },
        reports: {
          totalReports: Number(raw?.reports?.totalReports || 0),
          totalReportedProducts: Number(
            raw?.reports?.totalReportedProducts || 0
          ),
        },
      });
      console.log('Fetched product statistics:', raw);
      console.log('Review data:', data.reviews);
    } finally {
      setLoading(false);
    }
  }, [type, year, month]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Chart option
  const chartOption = useMemo(
    () => ({
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow',
        },
        formatter: function (params) {
          const data = params[0]; // vì chỉ có 1 series
          return `${data.axisValue}<br/>Số lượng bán: ${data.data}`;
        },
      },
      grid: { left: 40, right: 16, bottom: 32, top: 16, containLabel: true },
      xAxis: { type: 'category', data: data.chart.map((i) => i.label) },
      yAxis: { type: 'value', minInterval: 1 },
      series: [
        {
          type: 'bar',
          data: data.chart.map((i) => i.totalSold),
          barWidth: '45%',
          itemStyle: { color: '#f97316', borderRadius: [4, 4, 0, 0] },
        },
      ],
    }),
    [data.chart]
  );

  return (
    <div className="px-4 w-full">
      <div className="grid grid-cols-5 gap-4">
        <div className="col-span-3 pt-4">
          <Header
            type={type}
            year={year}
            month={month}
            onTypeChange={setType}
            onYearChange={setYear}
            onMonthChange={setMonth}
          />
          <Summary data={data} loading={loading} />
          <div className="bg-white border rounded-xs p-3">
            <div className="font-medium mb-1">
              Tổng lượt bán sản phẩm theo {type === 'month' ? 'tháng' : 'năm'}
            </div>
            <ReactECharts option={chartOption} style={{ height: 260 }} />
          </div>
          <div className="mt-4">
            <TopProductsCard
              title="Top 10 sản phẩm bán chạy nhất"
              products={data.topProducts}
            />
          </div>
        </div>
        <div className="col-span-2 pt-4">
          <ProductStatisticPanel
            title={`Thống kê sản phẩm ${type === 'month' ? `tháng ${month}/${year}` : `năm ${year}`}`}
            summary={data.summary}
            reviews={data.reviews}
            reports={data.reports}
            onRefresh={fetchData}
          />
        </div>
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
    <div className="flex flex-wrap justify-between gap-3 mb-4">
      <h2 className="text-lg font-semibold text-gray-700">Thống kê sản phẩm</h2>
      <div className="flex flex-wrap gap-1 text-xs">
        {['month', 'year'].map((t) => (
          <button
            key={t}
            onClick={() => onTypeChange(t)}
            className={`px-3 py-1 rounded-xs ${type === t ? 'bg-orange-500 text-white' : 'bg-gray-100'}`}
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
    <StatCard
      label="Tổng SP"
      value={data.summary?.totalProducts}
      loading={loading}
    />
    <StatCard
      label="Tổng lượt bán"
      value={data.summary?.totalSold}
      loading={loading}
    />
    <StatCard
      label="Tổng đánh giá"
      value={data.reviews?.totalReviews || 0}
      loading={loading}
    />
    <StatCard
      label="Tổng SP ĐG"
      value={data.reviews?.totalReviewedProducts || 0}
      loading={loading}
    />
    <StatCard
      label="SP bị báo cáo"
      value={data.reports?.totalReportedProducts || 0}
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

const TopProductsCard = ({ title, products }) => {
  if (!Array.isArray(products) || products.length === 0) return null;

  return (
    <div className="border rounded-xs p-3 bg-white">
      <div className="font-semibold text-gray-700 mb-2">{title}</div>
      <div className="divide-y divide-gray-200">
        {products.map((p, index) => (
          <div
            key={p._id}
            className="flex justify-between items-center py-1 text-sm"
          >
            <span className="w-6 text-orange-500 text-lg font-bold">
              {index + 1}
            </span>{' '}
            {/* Thứ hạng */}
            <div className="flex-1 ml-2">
              <div className="font-medium text-gray-700">{p.name}</div>
              <div className="text-xs text-gray-400">{p._id}</div>
            </div>
            <span className="text-xs ">Đã bán: {p.totalSold}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProductStatisticPage;
