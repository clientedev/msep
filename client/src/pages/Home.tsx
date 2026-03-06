import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Users, BookOpen, TrendingUp, Award } from "lucide-react";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { getLoginUrl } from "@/const";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  
  // Fetch data
  const { data: students, isLoading: studentsLoading } = trpc.students.list.useQuery();
  const { data: units, isLoading: unitsLoading } = trpc.curriculumUnits.list.useQuery();
  const { data: ranking, isLoading: rankingLoading } = trpc.progress.getRanking.useQuery();

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-center">Sistema de Avaliação MSEP</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-gray-600">
              Sistema de gerenciamento e acompanhamento de avaliações de alunos baseado no modelo MSEP (Metodologia SENAI de Educação Profissional).
            </p>
            <Button asChild>
              <a href={getLoginUrl()}>Fazer Login</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Calculate statistics
  const totalStudents = students?.length || 0;
  const totalUnits = units?.length || 0;
  const averageProgress = ranking?.length 
    ? (ranking.reduce((sum, s) => sum + (s.progressPercentage || 0), 0) / ranking.length).toFixed(1)
    : 0;

  // Prepare chart data for progress distribution
  const progressDistribution = ranking?.reduce((acc, student) => {
    const percentage = student.progressPercentage || 0;
    if (percentage === 0) acc[0]++;
    else if (percentage < 25) acc[1]++;
    else if (percentage < 50) acc[2]++;
    else if (percentage < 75) acc[3]++;
    else acc[4]++;
    return acc;
  }, [0, 0, 0, 0, 0]) || [0, 0, 0, 0, 0];

  const chartData = [
    { name: "0-25%", value: progressDistribution[0] || 0 },
    { name: "25-50%", value: progressDistribution[1] || 0 },
    { name: "50-75%", value: progressDistribution[2] || 0 },
    { name: "75-100%", value: progressDistribution[3] || 0 },
    { name: "100%", value: progressDistribution[4] || 0 },
  ];

  const COLORS = ["#ef4444", "#f97316", "#eab308", "#84cc16", "#22c55e"];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-2">Bem-vindo ao Sistema de Avaliação MSEP</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Alunos</CardTitle>
              <Users className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              {studentsLoading ? (
                <Skeleton className="h-8 w-12" />
              ) : (
                <>
                  <div className="text-2xl font-bold">{totalStudents}</div>
                  <p className="text-xs text-gray-500">Alunos ativos no curso</p>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Unidades Curriculares</CardTitle>
              <BookOpen className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              {unitsLoading ? (
                <Skeleton className="h-8 w-12" />
              ) : (
                <>
                  <div className="text-2xl font-bold">{totalUnits}</div>
                  <p className="text-xs text-gray-500">UCs no curso</p>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Progresso Médio</CardTitle>
              <TrendingUp className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              {rankingLoading ? (
                <Skeleton className="h-8 w-12" />
              ) : (
                <>
                  <div className="text-2xl font-bold">{averageProgress}%</div>
                  <p className="text-xs text-gray-500">Média da turma</p>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Top Aluno</CardTitle>
              <Award className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              {rankingLoading ? (
                <Skeleton className="h-8 w-20" />
              ) : ranking && ranking.length > 0 ? (
                <>
                  <div className="text-2xl font-bold">{ranking[0].progressPercentage?.toFixed(0) || 0}%</div>
                  <p className="text-xs text-gray-500 truncate">{ranking[0].name}</p>
                </>
              ) : (
                <p className="text-xs text-gray-500">Sem dados</p>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Distribuição de Progresso</CardTitle>
            </CardHeader>
            <CardContent>
              {rankingLoading ? (
                <Skeleton className="h-64 w-full" />
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Top 10 Alunos</CardTitle>
            </CardHeader>
            <CardContent>
              {rankingLoading ? (
                <Skeleton className="h-64 w-full" />
              ) : ranking && ranking.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={ranking.slice(0, 10)}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} interval={0} tick={{ fontSize: 12 }} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="progressPercentage" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-gray-500">Sem dados disponíveis</p>
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Ações Rápidas</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/students">Gerenciar Alunos</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/evaluation">Registrar Avaliação</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/reports">Gerar Relatórios</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
