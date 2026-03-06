import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Download, FileText } from "lucide-react";
import { toast } from "sonner";

export default function Reports() {
  const { data: students, isLoading: studentsLoading } = trpc.students.list.useQuery();
  const { data: ranking, isLoading: rankingLoading } = trpc.progress.getRanking.useQuery();
  const [selectedStudent, setSelectedStudent] = useState<string>("");

  const { data: studentProgress } = trpc.progress.getStudentProgress.useQuery(
    { studentId: parseInt(selectedStudent) },
    { enabled: !!selectedStudent }
  );

  const handleExportPDF = async () => {
    try {
      toast.loading("Gerando PDF...");
      
      // Create a simple PDF export using the browser's print functionality
      const printWindow = window.open("", "_blank");
      if (!printWindow) {
        toast.error("Não foi possível abrir janela de impressão");
        return;
      }

      const selectedStudentData = students?.find((s) => s.id === parseInt(selectedStudent));
      const progress = parseFloat(studentProgress?.progressPercentage?.toString() || "0");

      const htmlContent = `
        <!DOCTYPE html>
        <html>
          <head>
            <title>Relatório de Avaliação - ${selectedStudentData?.name}</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              h1 { color: #333; }
              .info { margin: 20px 0; }
              .progress-bar { width: 100%; height: 20px; background: #eee; border-radius: 10px; overflow: hidden; }
              .progress-fill { height: 100%; background: #3b82f6; width: ${progress}%; }
              table { width: 100%; border-collapse: collapse; margin: 20px 0; }
              th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
              th { background: #f5f5f5; }
            </style>
          </head>
          <body>
            <h1>Relatório de Avaliação MSEP</h1>
            <div class="info">
              <p><strong>Aluno:</strong> ${selectedStudentData?.name}</p>
              <p><strong>Email:</strong> ${selectedStudentData?.email || "-"}</p>
              <p><strong>Matrícula:</strong> ${selectedStudentData?.registrationNumber || "-"}</p>
              <p><strong>Data do Relatório:</strong> ${new Date().toLocaleDateString("pt-BR")}</p>
            </div>
            
            <h2>Progresso Geral</h2>
            <div class="info">
              <p><strong>Percentual de Conclusão:</strong> ${typeof progress === 'number' ? progress.toFixed(1) : '0'}%</p>
              <div class="progress-bar">
                <div class="progress-fill"></div>
              </div>
            </div>

            <h2>Instruções</h2>
            <p>Este é um relatório preliminar. Para um relatório completo com gráficos e análises detalhadas, utilize a função de exportação Excel.</p>
          </body>
        </html>
      `;

      printWindow.document.write(htmlContent);
      printWindow.document.close();
      printWindow.print();
      
      toast.success("PDF gerado com sucesso");
    } catch (error) {
      toast.error("Erro ao gerar PDF");
    }
  };

  const handleExportExcel = async () => {
    try {
      toast.loading("Gerando Excel...");
      
      // Create CSV content
      const headers = ["Nome", "Email", "Matrícula", "Progresso (%)", "Status"];
      const rows = ranking?.map((student) => [
        student.name,
        student.email || "-",
        student.registrationNumber || "-",
        student.progressPercentage?.toFixed(1) || "0",
        student.progressPercentage && student.progressPercentage >= 75 ? "Concluído" : "Em Progresso",
      ]) || [];

      const csvContent = [
        headers.join(","),
        ...rows.map((row) => row.join(",")),
      ].join("\n");

      // Create blob and download
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      
      link.setAttribute("href", url);
      link.setAttribute("download", `relatorio-alunos-${new Date().toISOString().split("T")[0]}.csv`);
      link.style.visibility = "hidden";
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success("Excel exportado com sucesso");
    } catch (error) {
      toast.error("Erro ao exportar Excel");
    }
  };

  const getStatusBadge = (progress?: number) => {
    if (!progress) return <Badge variant="secondary">Não Iniciado</Badge>;
    if (progress < 25) return <Badge variant="destructive">Crítico</Badge>;
    if (progress < 50) return <Badge variant="outline">Atrasado</Badge>;
    if (progress < 75) return <Badge variant="secondary">Em Progresso</Badge>;
    return <Badge variant="default">Concluído</Badge>;
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Relatórios</h1>
          <p className="text-gray-600 mt-2">Gere e exporte relatórios de avaliação</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Exportar Relatórios</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-3 flex-wrap">
              <Button onClick={handleExportPDF} disabled={rankingLoading} className="gap-2">
                <FileText className="h-4 w-4" />
                Exportar PDF
              </Button>
              <Button onClick={handleExportExcel} disabled={rankingLoading} variant="outline" className="gap-2">
                <Download className="h-4 w-4" />
                Exportar Excel
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Relatório Individual</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="student">Selecione um Aluno</Label>
              {studentsLoading ? (
                <Skeleton className="h-10 w-full mt-2" />
              ) : (
                <Select value={selectedStudent} onValueChange={setSelectedStudent}>
                  <SelectTrigger id="student">
                    <SelectValue placeholder="Selecione um aluno" />
                  </SelectTrigger>
                  <SelectContent>
                    {students?.map((student) => (
                      <SelectItem key={student.id} value={student.id.toString()}>
                        {student.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            {selectedStudent && studentProgress && (
              <div className="space-y-4 border-t pt-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Total de Competências</p>
                    <p className="text-2xl font-bold">{studentProgress.totalCompetencies}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Competências Atingidas</p>
                    <p className="text-2xl font-bold text-green-600">{studentProgress.achievedCompetencies}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Progresso</p>
                    <p className="text-2xl font-bold text-blue-600">{studentProgress.progressPercentage}%</p>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-gray-600 mb-2">Status</p>
                  {getStatusBadge(parseFloat(studentProgress.progressPercentage.toString()))}
                </div>

                <Button onClick={handleExportPDF} className="w-full gap-2">
                  <FileText className="h-4 w-4" />
                  Exportar Relatório Individual em PDF
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Ranking de Alunos</CardTitle>
          </CardHeader>
          <CardContent>
            {rankingLoading ? (
              <div className="space-y-2">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : ranking && ranking.length > 0 ? (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Posição</TableHead>
                      <TableHead>Nome</TableHead>
                      <TableHead>Progresso</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {ranking.map((student, index) => (
                      <TableRow key={student.id}>
                        <TableCell className="font-bold">#{index + 1}</TableCell>
                        <TableCell>{student.name}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className="w-24 bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-blue-600 h-2 rounded-full"
                                style={{ width: `${student.progressPercentage || 0}%` }}
                              />
                            </div>
                            <span className="text-sm font-medium">{student.progressPercentage?.toFixed(1) || 0}%</span>
                          </div>
                        </TableCell>
                        <TableCell>{getStatusBadge(student.progressPercentage)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">Nenhum dado disponível</p>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
