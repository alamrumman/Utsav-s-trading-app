import React, { useEffect, useRef, useState } from "react";
import { TrendingUp, BarChart3, Activity } from "lucide-react";

const LiveMarket = () => {
  const chartContainerRef = useRef(null);
  const [isLoading, setIsLoading] = useState(true);
  const [marketData, setMarketData] = useState({
    nifty50: {
      price: 0,
      change: 0,
      changePercent: 0,
    },
  });

  useEffect(() => {
    // Initialize TradingView widget
    if (window.TradingView && chartContainerRef.current) {
      new window.TradingView.widget({
        width: "100%",
        height: 400,
        symbol: "NSE:NIFTY50",
        interval: "1D",
        timezone: "Asia/Kolkata",
        theme: "light",
        style: "1",
        locale: "in",
        toolbar_bg: "#f1f3f4",
        enable_publishing: false,
        hide_side_toolbar: false,
        allow_symbol_change: true,
        container_id: "tradingview_chart",
        studies: ["RSI@tv-basicstudies", "MACD@tv-basicstudies"],
      });
      setIsLoading(false);
    }

    // Simulate market data (in real app, this would come from API)
    const interval = setInterval(() => {
      setMarketData({
        nifty50: {
          price: 19500 + Math.random() * 200 - 100,
          change: (Math.random() - 0.5) * 100,
          changePercent: (Math.random() - 0.5) * 2,
        },
      });
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-green-100 rounded-lg">
            <Activity className="h-6 w-6 text-green-600" />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-gray-900">Live Market</h3>
            <p className="text-sm text-gray-600">
              Real-time market data and charts
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span>Live</span>
        </div>
      </div>

      {/* Market Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-600">NIFTY 50</p>
              <p className="text-2xl font-bold text-blue-900">
                {marketData.nifty50.price.toFixed(2)}
              </p>
            </div>
            <TrendingUp className="h-8 w-8 text-blue-600" />
          </div>
          <div className="flex items-center mt-2">
            <span
              className={`text-sm font-medium ${
                marketData.nifty50.change >= 0
                  ? "text-green-600"
                  : "text-red-600"
              }`}
            >
              {marketData.nifty50.change >= 0 ? "+" : ""}
              {marketData.nifty50.change.toFixed(2)}
            </span>
            <span
              className={`ml-2 text-sm ${
                marketData.nifty50.changePercent >= 0
                  ? "text-green-600"
                  : "text-red-600"
              }`}
            >
              ({marketData.nifty50.changePercent >= 0 ? "+" : ""}
              {marketData.nifty50.changePercent.toFixed(2)}%)
            </span>
          </div>
        </div>

        <div className="bg-gradient-to-r from-green-50 to-green-100 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-600">
                Market Status
              </p>
              <p className="text-lg font-bold text-green-900">Open</p>
            </div>
            <BarChart3 className="h-8 w-8 text-green-600" />
          </div>
          <p className="text-sm text-green-700 mt-1">NSE Trading Hours</p>
        </div>

        <div className="bg-gradient-to-r from-purple-50 to-purple-100 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-purple-600">Volume</p>
              <p className="text-lg font-bold text-purple-900">High</p>
            </div>
            <Activity className="h-8 w-8 text-purple-600" />
          </div>
          <p className="text-sm text-purple-700 mt-1">Active Trading</p>
        </div>
      </div>

      {/* TradingView Chart */}
      <div className="border rounded-lg overflow-hidden">
        <div className="bg-gray-50 px-4 py-2 border-b">
          <h4 className="text-sm font-medium text-gray-700">NIFTY 50 Chart</h4>
        </div>
        <div className="relative">
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-50">
              <div className="flex items-center space-x-2">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                <span className="text-sm text-gray-600">Loading chart...</span>
              </div>
            </div>
          )}
          <div
            id="tradingview_chart"
            ref={chartContainerRef}
            className="w-full"
            style={{ height: "400px" }}
          ></div>
        </div>
      </div>

      {/* Market Info */}
      <div className="mt-4 text-center">
        <p className="text-xs text-gray-500">
          Chart provided by TradingView. Data is for educational purposes only.
        </p>
        <p className="text-xs text-gray-400 mt-1">
          * TradingView API key will be required for full functionality
        </p>
      </div>
    </div>
  );
};

export default LiveMarket;
