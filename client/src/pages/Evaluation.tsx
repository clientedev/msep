import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

export default function Evaluation() {
  const { data: students, isLoading: studentsLoading } = trpc.students.list.useQuery();
  const { data: units, isLoading: unitsLoading } = trpc.curriculumUnits.list.useQuery();
  
  const [selectedStudent, setSelectedStudent] = useState<string>("");
  const [selectedUnit, setSelectedUnit] = useState<string>("");
  const [notes, setNotes] = useState("");
  
  const { data: competencies, isLoading: competenciesLoading } = trpc.competencies.listByUnit.useQuery(
    { unitId: parseInt(selectedUnit) },
    { enabled: !!selectedUnit }
  );

  const { data: evaluations } = trpc.evaluations.getByStudent.useQuery(
    { studentId: parseInt(selectedStudent), unitId: parseInt(selectedUnit) },
    { enabled: !!selectedStudent && !!selectedUnit }
  );

  const recordMutation = trpc.evaluations.record.useMutation();

  const handleEvaluate = async (competencyId: number, status: "achieved" | "developing" | "not_achieved" | "not_started") => {
    if (!selectedStudent || !selectedUnit) {
      toast.error("Selecione aluno e unidade curricular");
      return;
    }

    try {
      await recordMutation.mutateAsync({
        studentId: parseInt(selectedStudent),
        competencyId,
        curriculumUnitId: parseInt(selectedUnit),
        status,
        notes,
      });
      toast.success("Avaliação registrada com sucesso");
    } catch (error) {
      toast.error("Erro ao registrar avaliação");
    }
  };

  const getEvaluationStatus = (competencyId: number) => {
    return evaluations?.find((e) => e.competencyId === competencyId)?.status;
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case "achieved":
        return "bg-green-100 text-green-800";
      case "developing":
        return "bg-yellow-100 text-yellow-800";
      case "not_achieved":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusLabel = (status?: string) => {
    switch (status) {
      case "achieved":
        return "Atingiu";
      case "developing":
        return "Em Desenvolvimento";
      case "not_achieved":
        return "Não Atingiu";
      default:
        return "Não Avaliado";
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Registrar Avaliação</h1>
          <p className="text-gray-600 mt-2">Avalie as competências dos alunos</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Seleção</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="student">Aluno</Label>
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

              <div>
                <Label htmlFor="unit">Unidade Curricular</Label>
                {unitsLoading ? (
                  <Skeleton className="h-10 w-full mt-2" />
                ) : (
                  <Select value={selectedUnit} onValueChange={setSelectedUnit}>
                    <SelectTrigger id="unit">
                      <SelectValue placeholder="Selecione uma UC" />
                    </SelectTrigger>
                    <SelectContent>
                      {units?.map((unit) => (
                        <SelectItem key={unit.id} value={unit.id.toString()}>
                          {unit.code} - {unit.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
            </div>

            <div>
              <Label htmlFor="notes">Observações</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Adicione observações sobre a avaliação"
                className="mt-2"
              />
            </div>
          </CardContent>
        </Card>

        {selectedStudent && selectedUnit && (
          <Card>
            <CardHeader>
              <CardTitle>Competências</CardTitle>
            </CardHeader>
            <CardContent>
              {competenciesLoading ? (
                <div className="space-y-2">
                  {[...Array(3)].map((_, i) => (
                    <Skeleton key={i} className="h-24 w-full" />
                  ))}
                </div>
              ) : competencies && competencies.length > 0 ? (
                <div className="space-y-4">
                  {competencies.map((competency) => (
                    <div key={competency.id} className="border rounded-lg p-4 space-y-3">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">{competency.description}</h3>
                          <Badge className="mt-2" variant="outline">
                            {competency.type === "technical" ? "Técnica" : "Socioemocional"}
                          </Badge>
                        </div>
                        <Badge className={getStatusColor(getEvaluationStatus(competency.id))}>
                          {getStatusLabel(getEvaluationStatus(competency.id))}
                        </Badge>
                      </div>

                      <div className="flex gap-2 flex-wrap">
                        <Button
                          size="sm"
                          variant={getEvaluationStatus(competency.id) === "achieved" ? "default" : "outline"}
                          onClick={() => handleEvaluate(competency.id, "achieved")}
                          disabled={recordMutation.isPending}
                        >
                          Atingiu
                        </Button>
                        <Button
                          size="sm"
                          variant={getEvaluationStatus(competency.id) === "developing" ? "default" : "outline"}
                          onClick={() => handleEvaluate(competency.id, "developing")}
                          disabled={recordMutation.isPending}
                        >
                          Em Desenvolvimento
                        </Button>
                        <Button
                          size="sm"
                          variant={getEvaluationStatus(competency.id) === "not_achieved" ? "default" : "outline"}
                          onClick={() => handleEvaluate(competency.id, "not_achieved")}
                          disabled={recordMutation.isPending}
                        >
                          Não Atingiu
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">Nenhuma competência encontrada</p>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
