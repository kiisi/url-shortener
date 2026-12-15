"use client";

import { StatCard, ChartCard, ActionDropdown } from "@/app/components/dashboard";
import { Link2, MousePointerClick, TrendingUp, Activity, ExternalLink, Copy, QrCode, LinkIcon } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { mockDashboardData, mockLinks } from "@/lib/mockData";
import { format } from "date-fns";
import { cn } from "@/utils";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { LinkType } from "@/types/link";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";

export default function DashboardOverviewPage() {
  const { kpis, clickHistory } = mockDashboardData;

  const { data } = useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => {
      const response = await fetch("/api/dashboard/overview", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include"
      });

      if (!response.ok) {
        const error = await response.json().catch(() => null);

        throw new Error(error?.message || "Failed to fetch dashboard overview");
      }
      // DashboardOverviewResponse
      const data = await response.json();
      console.log("Data", data);

      return data;
    },
  });

  const dashboardOverviewData = data?.data?.overview;
  const topPerformingLinks = data?.data?.topPerformingLinks;
  const recentActivity = data?.data?.recentActivity;
  const clicksOverTime = data?.data?.clicksOverTime;

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
        <div>
          <h1 className="text-2xl font-bold text-heading">Overview</h1>
          <p className="text-sm text-paragraph mt-1">Here&apos;s what&apos;s happening with your links today.</p>
        </div>
        <div className="flex items-center gap-2">
          <select className="bg-white border border-border rounded-xl px-4 py-2 text-sm font-medium text-heading focus:outline-none focus:ring-2 focus:ring-primary/20">
            <option>Last 7 days</option>
            <option>Last 30 days</option>
            <option>This month</option>
            <option>All time</option>
          </select>
        </div>
      </div>

      <Swiper
        slidesPerView={1.2}
        spaceBetween={12}
        breakpoints={{
          480: { slidesPerView: 1.8, spaceBetween: 14 },
          640: { slidesPerView: 2.4, spaceBetween: 16 },
          1024: { slidesPerView: 3.2, spaceBetween: 16 },
          1200: { slidesPerView: 4, spaceBetween: 16 },
        }}
        className="mb-4"
      >
        <SwiperSlide>
          <StatCard
            title="Total Links"
            value={dashboardOverviewData?.totalLinks?.toLocaleString()}
            icon={LinkIcon}
          // trend={kpis.totalLinksGrowth}
          // trendDirection="up"
          />
        </SwiperSlide>
        <SwiperSlide>
          <StatCard
            title="Total Clicks"
            value={dashboardOverviewData?.totalClicks?.toLocaleString()}
            icon={MousePointerClick}
          // trend={kpis.totalClicksGrowth}
          // trendDirection="up"
          />
        </SwiperSlide>
        <SwiperSlide>
          <StatCard
            title="Active Links"
            value={dashboardOverviewData?.activeLinks?.toLocaleString()}
            icon={Activity}
            // trend={kpis.activeLinksGrowth}
            trendDirection="up"
          />
        </SwiperSlide>
        <SwiperSlide>
          <StatCard
            title="Avg. Clicks / Link"
            value={dashboardOverviewData?.avgClicksPerActiveLink}
            icon={TrendingUp}
          // trend={kpis.avgCtrGrowth}
          // trendDirection="up"
          />
        </SwiperSlide >

      </Swiper>
      {/* <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-4">
        
      </div> */}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-4">
        <div className="xl:col-span-2">
          <ChartCard title="Clicks over time" description="Total clicks across all your short links.">
            <div className="h-[300px] mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={clicksOverTime} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorClicks" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3964FE" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#3964FE" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis
                    dataKey="date"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748B', fontSize: 12 }}
                    dy={10}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748B', fontSize: 12 }}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #E2E8F0',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="clicks"
                    stroke="#3964FE"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorClicks)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>

        <div>
          <ChartCard title="Top Performing Links" className="h-full">
            <div className="flex flex-col gap-4 mt-4">
              {topPerformingLinks && topPerformingLinks.map((link: LinkType) => (
                <div key={link.id} className="flex items-center justify-between p-3 rounded-xl border border-border/50 bg-surface/50 hover:bg-surface transition-colors">
                  <div className="min-w-0 flex-1 mr-4">
                    <Link
                      href={`${process.env.NEXT_PUBLIC_BASE_URL}/${link.shortCode}`}
                      target="_blank" className="text-sm font-semibold text-heading hover:text-primary truncate">
                      {String(`${process.env.NEXT_PUBLIC_BASE_URL}/${link.shortCode}`).replace(/^https?:\/\//, "")}
                    </Link>
                    <p className="text-xs text-paragraph truncate">{link.originalUrl}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-heading">{link.clickCount.toLocaleString()}</p>
                    <p className="text-[10px] text-paragraph uppercase">Clicks</p>
                  </div>
                </div>
              ))}
            </div>
          </ChartCard>
        </div>
      </div>

      <div>
        <h2 className="text-xl font-bold text-heading mb-4 mt-2">Recent Activity</h2>
        <div className="bg-white border border-border rounded-2xl overflow-hidden">
          {recentActivity && recentActivity.map((link: LinkType, i: number) => (
            <div key={link.id} className={cn("flex flex-col sm:flex-row sm:items-center justify-between p-5 gap-4", i !== 0 && "border-t border-border")}>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <LinkIcon size={20} className="text-primary" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <a href={`${process.env.NEXT_PUBLIC_BASE_URL}/${link.shortCode}`} target="_blank" className="font-semibold text-heading hover:text-primary transition-colors">
                      {String(`${process.env.NEXT_PUBLIC_BASE_URL}/${link.shortCode}`).replace(/^https?:\/\//, "")}
                    </a>
                    <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full uppercase", link.status.toLowerCase() === 'active' ? 'bg-success/10 text-success' : 'bg-paragraph/10 text-paragraph')}>
                      {link.status}
                    </span>
                  </div>
                  <p className="text-sm text-paragraph truncate max-w-md mt-1">{link.originalUrl}</p>
                  <p className="text-xs text-paragraph/60 mt-1">Created {format(new Date(link.createdAt), 'MMM dd, yyyy')}</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 self-start sm:self-center ml-6 sm:ml-0">
                <div className="text-right mr-4 hidden sm:block">
                  <p className="text-sm font-bold text-heading">{link.clickCount.toLocaleString()}</p>
                  <p className="text-[10px] text-paragraph uppercase">Clicks</p>
                </div>
                <button className="p-2 text-paragraph hover:text-primary hover:bg-primary/10 rounded-lg transition-colors tooltip-trigger" title="Copy Link">
                  <Copy size={16} />
                </button>
                <button className="p-2 text-paragraph hover:text-primary hover:bg-primary/10 rounded-lg transition-colors tooltip-trigger" title="QR Code">
                  <QrCode size={16} />
                </button>
                {/* <ActionDropdown items={[
                  { label: "View Analytics", icon: Activity, onClick: () => { } },
                  { label: "Edit Link", icon: Link2, onClick: () => { } },
                  { label: "Archive", icon: ExternalLink, onClick: () => { } },
                ]} /> */}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
