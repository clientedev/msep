import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { Users, BookOpen, TrendingUp, Award } from "lucide-react";
import { Link } from "wouter";
import { getLoginUrl } from "@/const";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  
  const { data: students = [], isLoading: studentsLoading } = trpc.students.list.useQuery();
  const { data: units = [], isLoading: unitsLoading } = trpc.curriculumUnits.list.useQuery();
  const { data: ranking = [], isLoading: rankingLoading } = trpc.progress.getRanking.useQuery();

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

  const totalStudents = students.length || 0;
  const totalUnits = units.length || 0;
  const averageProgress = ranking.length 
    ? (ranking.reduce((sum, s) => sum + (s.progressPercentage || 0), 0) / ranking.length).toFixed(1)
    : 0;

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
              <div className="text-2xl font-bold">{totalStudents}</div>
              <p className="text-xs text-gray-500">Alunos ativos no curso</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Unidades Curriculares</CardTitle>
              <BookOpen className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalUnits}</div>
              <p className="text-xs text-gray-500">UCs no curso</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Progresso Médio</CardTitle>
              <TrendingUp className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{averageProgress}%</div>
              <p className="text-xs text-gray-500">Média da turma</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Top Aluno</CardTitle>
              <Award className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              {ranking && ranking.length > 0 ? (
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

        {ranking && ranking.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Top 10 Alunos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {ranking.slice(0, 10).map((student, index) => (
                  <div key={student.id} className="flex justify-between items-center p-2 border-b">
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-gray-500">#{index + 1}</span>
                      <span className="font-medium">{student.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-24 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full"
                          style={{ width: `${student.progressPercentage || 0}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium">{student.progressPercentage?.toFixed(1) || 0}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
