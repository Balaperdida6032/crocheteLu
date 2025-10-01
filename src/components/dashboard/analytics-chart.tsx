"use client";

import { useEffect, useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import { createClientSupabase } from "@/lib/supabase/client";
import { Eye, Heart, TrendingUp } from "lucide-react";

interface AnalyticsData {
  date: string;
  views: number;
  likes: number;
}

interface Stats {
  totalViews: number;
  totalLikes: number;
  avgViewsPerDay: number;
  avgLikesPerDay: number;
}

export function AnalyticsChart() {
  const [data, setData] = useState<AnalyticsData[]>([]);
  const [stats, setStats] = useState<Stats>({
    totalViews: 0,
    totalLikes: 0,
    avgViewsPerDay: 0,
    avgLikesPerDay: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const supabase = createClientSupabase();
        
        // Obtener datos de page_views de los últimos 30 días
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        // Temporalmente comentado hasta que se configure la tabla en Supabase
        // const { data: pageViews, error: pageViewsError } = await supabase
        //   .from('page_views')
        //   .select('timestamp, page_url')
        //   .gte('timestamp', thirtyDaysAgo.toISOString())
        //   .order('timestamp', { ascending: true });

        // if (pageViewsError) {
        //   console.error('Error fetching page views:', pageViewsError);
        //   // Fallback a datos simulados si hay error
        //   generateFallbackData();
        //   return;
        // }

        // Obtener datos de likes de productos
        // const { data: likes, error: likesError } = await supabase
        //   .from('product_likes')
        //   .select('created_at')
        //   .gte('created_at', thirtyDaysAgo.toISOString())
        //   .order('created_at', { ascending: true });

        // if (likesError) {
        //   console.error('Error fetching likes:', likesError);
        // }

        // Procesar datos por día
        const analyticsData: AnalyticsData[] = [];
        const dailyViews: { [key: string]: number } = {};
        const dailyLikes: { [key: string]: number } = {};

        // Inicializar todos los días con 0
        for (let i = 29; i >= 0; i--) {
          const date = new Date();
          date.setDate(date.getDate() - i);
          const dateStr = date.toISOString().split('T')[0];
          dailyViews[dateStr] = 0;
          dailyLikes[dateStr] = 0;
        }

        // Contar vistas por día
        // pageViews?.forEach(view => {
        //   const date = new Date(view.timestamp).toISOString().split('T')[0];
        //   if (dailyViews[date] !== undefined) {
        //     dailyViews[date]++;
        //   }
        // });

        // Contar likes por día
        // likes?.forEach(like => {
        //   const date = new Date(like.created_at).toISOString().split('T')[0];
        //   if (dailyLikes[date] !== undefined) {
        //     dailyLikes[date]++;
        //   }
        // });

        // Crear array de datos
        // Object.keys(dailyViews).forEach(date => {
        //   analyticsData.push({
        //     date,
        //     views: dailyViews[date],
        //     likes: dailyLikes[date] || 0,
        //   });
        // });

        // Calcular estadísticas
        // const totalViews = Object.values(dailyViews).reduce((sum, views) => sum + views, 0);
        // const totalLikes = Object.values(dailyLikes).reduce((sum, likes) => sum + likes, 0);

        // setData(analyticsData);
        // setStats({
        //   totalViews,
        //   totalLikes,
        //   avgViewsPerDay: Math.floor(totalViews / 30),
        //   avgLikesPerDay: Math.floor(totalLikes / 30),
        // });
        
        // Usar datos simulados temporalmente
        generateFallbackData();
      } catch (error) {
        console.error("Error fetching analytics:", error);
        generateFallbackData();
      } finally {
        setLoading(false);
      }
    };

    const generateFallbackData = () => {
      // Datos simulados como fallback
      const analyticsData: AnalyticsData[] = [];
      let totalViews = 0;
      let totalLikes = 0;

      for (let i = 29; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        
        const baseViews = 50 + Math.random() * 100;
        const baseLikes = Math.floor(baseViews * (0.1 + Math.random() * 0.2));
        
        const views = Math.floor(baseViews + Math.sin(i * 0.3) * 20);
        const likes = Math.floor(baseLikes + Math.sin(i * 0.2) * 5);
        
        analyticsData.push({
          date: date.toISOString().split('T')[0],
          views: Math.max(0, views),
          likes: Math.max(0, likes),
        });
        
        totalViews += views;
        totalLikes += likes;
      }

      setData(analyticsData);
      setStats({
        totalViews,
        totalLikes,
        avgViewsPerDay: Math.floor(totalViews / 30),
        avgLikesPerDay: Math.floor(totalLikes / 30),
      });
    };

    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-gray-100 animate-pulse rounded-lg h-20"></div>
          ))}
        </div>
        <div className="bg-gray-100 animate-pulse rounded-lg h-80"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Estadísticas principales */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-r from-pink-500 to-purple-600 rounded-lg p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Total Vistas</p>
              <p className="text-2xl font-bold">{stats.totalViews.toLocaleString()}</p>
            </div>
            <Eye className="w-8 h-8 opacity-80" />
          </div>
        </div>
        
        <div className="bg-gradient-to-r from-purple-500 to-indigo-600 rounded-lg p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Total Me Gusta</p>
              <p className="text-2xl font-bold">{stats.totalLikes.toLocaleString()}</p>
            </div>
            <Heart className="w-8 h-8 opacity-80" />
          </div>
        </div>
        
        <div className="bg-gradient-to-r from-indigo-500 to-pink-600 rounded-lg p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Promedio Vistas/Día</p>
              <p className="text-2xl font-bold">{stats.avgViewsPerDay}</p>
            </div>
            <TrendingUp className="w-8 h-8 opacity-80" />
          </div>
        </div>
        
        <div className="bg-gradient-to-r from-pink-500 to-purple-600 rounded-lg p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Promedio Likes/Día</p>
              <p className="text-2xl font-bold">{stats.avgLikesPerDay}</p>
            </div>
            <Heart className="w-8 h-8 opacity-80" />
          </div>
        </div>
      </div>

      {/* Gráfico de líneas */}
      <div className="bg-white rounded-lg p-6 shadow-sm border">
        <h3 className="text-lg font-semibold mb-4">Vistas y Me Gusta (Últimos 30 días)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="date" 
              tickFormatter={(value) => new Date(value).toLocaleDateString('es-ES', { month: 'short', day: 'numeric' })}
            />
            <YAxis />
            <Tooltip 
              labelFormatter={(value) => new Date(value).toLocaleDateString('es-ES')}
              formatter={(value, name) => [
                value.toLocaleString(), 
                name === 'views' ? 'Vistas' : 'Me Gusta'
              ]}
            />
            <Line 
              type="monotone" 
              dataKey="views" 
              stroke="#ec4899" 
              strokeWidth={3}
              dot={{ fill: '#ec4899', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, stroke: '#ec4899', strokeWidth: 2 }}
            />
            <Line 
              type="monotone" 
              dataKey="likes" 
              stroke="#8b5cf6" 
              strokeWidth={3}
              dot={{ fill: '#8b5cf6', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, stroke: '#8b5cf6', strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Gráfico de barras */}
      <div className="bg-white rounded-lg p-6 shadow-sm border">
        <h3 className="text-lg font-semibold mb-4">Comparación Semanal</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={data.slice(-7)}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="date" 
              tickFormatter={(value) => new Date(value).toLocaleDateString('es-ES', { month: 'short', day: 'numeric' })}
            />
            <YAxis />
            <Tooltip 
              labelFormatter={(value) => new Date(value).toLocaleDateString('es-ES')}
              formatter={(value, name) => [
                value.toLocaleString(), 
                name === 'views' ? 'Vistas' : 'Me Gusta'
              ]}
            />
            <Bar dataKey="views" fill="#ec4899" radius={[4, 4, 0, 0]} />
            <Bar dataKey="likes" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
