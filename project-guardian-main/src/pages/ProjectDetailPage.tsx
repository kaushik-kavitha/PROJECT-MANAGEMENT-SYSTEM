import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { AppLayout } from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import * as projectService from "@/services/projects";
import * as taskService from "@/services/tasks";
import { getAllUsers } from "@/services/auth";
import { aiService } from "@/services/aiService";
import { Project, Task, User, Priority, TaskStatus } from "@/types";
import { Plus, Trash2, Pencil, ArrowLeft, Sparkles } from "lucide-react";

const priorityLabel: Record<Priority, string> = { low: "Low", medium: "Medium", high: "High" };
const statusLabel: Record<TaskStatus, string> = { todo: "To Do", in_progress: "In Progress", done: "Done" };

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);

  // Task form state
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDesc, setTaskDesc] = useState("");
  const [taskPriority, setTaskPriority] = useState<Priority>("medium");
  const [taskStatus, setTaskStatus] = useState<TaskStatus>("todo");
  const [taskAssignee, setTaskAssignee] = useState("");
  const [taskDueDate, setTaskDueDate] = useState("");
  const [isGeneratingDesc, setIsGeneratingDesc] = useState(false);
  const [isSuggestingPriority, setIsSuggestingPriority] = useState(false);

  const isAdmin = user?.role === "admin";

  const reload = async () => {
    if (!id) return;
    const p = await projectService.getProjectById(id);
    setProject(p);
    const t = await taskService.getTasksByProject(id);
    setTasks(t);
    setLoading(false);
  };

  useEffect(() => {
    getAllUsers().then(setUsers);
    reload();
  }, [id]);

  if (loading) {
    return (
      <AppLayout>
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-sm text-muted-foreground">Loading project...</p>
          </CardContent>
        </Card>
      </AppLayout>
    );
  }

  if (!project) {
    return (
      <AppLayout>
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-sm text-muted-foreground">Project not found or access denied.</p>
            <Button variant="outline" className="mt-4" onClick={() => navigate("/dashboard")}>
              Back to Dashboard
            </Button>
          </CardContent>
        </Card>
      </AppLayout>
    );
  }

  const projectMembers = users.filter(
    (u) => project.assignedMembers.includes(u.id) || u.id === project.createdBy
  );

  const openCreate = () => {
    setTaskTitle("");
    setTaskDesc("");
    setTaskPriority("medium");
    setTaskStatus("todo");
    setTaskAssignee(projectMembers[0]?.id || "");
    setTaskDueDate("");
    setEditTask(null);
    setShowForm(true);
  };

  const openEdit = (t: Task) => {
    setTaskTitle(t.title);
    setTaskDesc(t.description);
    setTaskPriority(t.priority);
    setTaskStatus(t.status);
    setTaskAssignee(t.assignedTo);
    setTaskDueDate(t.dueDate);
    setEditTask(t);
    setShowForm(true);
  };

  const handleSave = async () => {
    if (!taskTitle.trim() || !id) return;
    const assignee = (!editTask && !isAdmin && user) ? user.id : taskAssignee;
    if (editTask) {
      await taskService.updateTask(editTask.id, {
        title: taskTitle,
        description: taskDesc,
        priority: taskPriority,
        status: taskStatus,
        assignedTo: taskAssignee,
        dueDate: taskDueDate,
      });
    } else {
      await taskService.createTask(id, taskTitle, taskDesc, taskPriority, taskStatus, assignee, taskDueDate);
    }
    setShowForm(false);
    await reload();
  };

  const handleDelete = async (taskId: string) => {
    if (confirm("Delete this task?")) {
      await taskService.deleteTask(taskId);
      await reload();
    }
  };

  const handleAIDescription = async () => {
    if (taskTitle.trim()) {
      setIsGeneratingDesc(true);
      try {
        const desc = await aiService.generateTaskDescription(taskTitle);
        setTaskDesc(desc);
      } finally {
        setIsGeneratingDesc(false);
      }
    }
  };

  const handleAIPriority = async () => {
    if (taskTitle.trim()) {
      setIsSuggestingPriority(true);
      try {
        const priority = await aiService.suggestPriority(taskTitle);
        setTaskPriority(priority);
      } finally {
        setIsSuggestingPriority(false);
      }
    }
  };

  const getUserName = (userId: string) => users.find((u) => u.id === userId)?.name || "Unknown";

  return (
    <AppLayout>
      <div className="mb-6">
        <Button variant="ghost" size="sm" onClick={() => navigate("/dashboard")} className="mb-3">
          <ArrowLeft className="mr-1 h-3.5 w-3.5" />
          Back
        </Button>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-semibold text-foreground">{project.title}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{project.description}</p>
            <div className="mt-2 flex gap-1">
              {project.assignedMembers.map((mId) => (
                <Badge key={mId} variant="secondary" className="text-xs font-normal">
                  {getUserName(mId)}
                </Badge>
              ))}
            </div>
          </div>
          <Button onClick={openCreate} size="sm">
            <Plus className="mr-1 h-4 w-4" />
            Add Task
          </Button>
        </div>
      </div>

      {tasks.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-sm text-muted-foreground">No tasks yet. Add one to get started.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="rounded-md border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Assigned To</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead className="w-24">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tasks.map((t) => (
                <TableRow key={t.id}>
                  <TableCell>
                    <div>
                      <p className="text-sm font-medium text-foreground">{t.title}</p>
                      <p className="max-w-[300px] truncate text-xs text-muted-foreground">{t.description}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={t.priority === "high" ? "default" : "secondary"}
                      className="text-xs font-normal"
                    >
                      {priorityLabel[t.priority]}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs font-normal">
                      {statusLabel[t.status]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {getUserName(t.assignedTo)}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {t.dueDate || "--"}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(t)}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(t.id)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editTask ? "Edit Task" : "New Task"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Title</Label>
              <Input value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} placeholder="Task title" />
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label>Description</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAIDescription}
                  className="h-7 text-xs gap-1"
                  disabled={isGeneratingDesc || !taskTitle.trim()}
                >
                  <Sparkles className={`h-3 w-3 ${isGeneratingDesc ? 'animate-spin' : ''}`} />
                  {isGeneratingDesc ? "Generating..." : "AI Generate"}
                </Button>
              </div>
              <Textarea value={taskDesc} onChange={(e) => setTaskDesc(e.target.value)} placeholder="Task description" rows={3} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label>Priority</Label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleAIPriority}
                    className="h-6 text-xs text-muted-foreground gap-1"
                    disabled={isSuggestingPriority || !taskTitle.trim()}
                  >
                    <Sparkles className={`h-3 w-3 ${isSuggestingPriority ? 'animate-spin' : ''}`} />
                    {isSuggestingPriority ? "Suggesting..." : "Suggest"}
                  </Button>
                </div>
                <Select value={taskPriority} onValueChange={(v) => setTaskPriority(v as Priority)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Status</Label>
                <Select value={taskStatus} onValueChange={(v) => setTaskStatus(v as TaskStatus)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todo">To Do</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="done">Done</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            {(isAdmin || editTask) && (
              <div className="space-y-1.5">
                <Label>Assigned To</Label>
                <Select value={taskAssignee} onValueChange={setTaskAssignee}>
                  <SelectTrigger><SelectValue placeholder="Select member" /></SelectTrigger>
                  <SelectContent>
                    {projectMembers.map((m) => (
                      <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="space-y-1.5">
              <Label>Due Date</Label>
              <Input type="date" value={taskDueDate} onChange={(e) => setTaskDueDate(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button onClick={handleSave}>{editTask ? "Update" : "Create"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
