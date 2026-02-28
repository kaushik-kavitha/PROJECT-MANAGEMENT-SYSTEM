import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { AppLayout } from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import * as projectService from "@/services/projects";
import { getAllUsers } from "@/services/auth";
import { aiService } from "@/services/aiService";
import { getTasksByProject } from "@/services/tasks";
import { Project, User } from "@/types";
import { Plus, Trash2, Pencil, FolderOpen } from "lucide-react";

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [editProject, setEditProject] = useState<Project | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [taskCounts, setTaskCounts] = useState<Record<string, { total: number; done: number }>>({});
  const [aiSummaries, setAiSummaries] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  const isAdmin = user?.role === "admin";

  const reload = async () => {
    setLoading(true); // Set loading to true when reload is called
    try {
      const projs = await projectService.getProjects();
      setProjects(projs);

      const counts: Record<string, { total: number; done: number }> = {};
      const summaries: Record<string, string> = {};

      for (const p of projs) {
        const tasks = await getTasksByProject(p.id);
        const total = tasks.length;
        const done = tasks.filter((t) => t.status === "done").length;
        counts[p.id] = { total, done };

        // Fetch AI summary from backend
        const summary = await aiService.generateProjectSummary(p.title, total, done);
        summaries[p.id] = summary;
      }
      setTaskCounts(counts);
      setAiSummaries(summaries);
    } catch (error) {
      console.error("Dashboard load error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const projs = await projectService.getProjects();
        setProjects(projs);

        const allUsers = await getAllUsers();
        setUsers(allUsers);

        const counts: Record<string, { total: number; done: number }> = {};
        const summaries: Record<string, string> = {};

        for (const p of projs) {
          const tasks = await getTasksByProject(p.id);
          const total = tasks.length;
          const done = tasks.filter((t) => t.status === "done").length;
          counts[p.id] = { total, done };

          // Fetch AI summary from backend
          const summary = await aiService.generateProjectSummary(p.title, total, done);
          summaries[p.id] = summary;
        }
        setTaskCounts(counts);
        setAiSummaries(summaries);
      } catch (error) {
        console.error("Dashboard load error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const members = users.filter((u) => u.role === "member");

  const openCreate = () => {
    setTitle("");
    setDescription("");
    setSelectedMembers([]);
    setEditProject(null);
    setShowCreate(true);
  };

  const openEdit = (p: Project) => {
    setTitle(p.title);
    setDescription(p.description);
    setSelectedMembers(p.assignedMembers);
    setEditProject(p);
    setShowCreate(true);
  };

  const handleSave = async () => {
    if (!title.trim()) return;
    if (editProject) {
      await projectService.updateProject(editProject.id, { title, description, assignedMembers: selectedMembers });
    } else {
      await projectService.createProject(title, description, selectedMembers);
    }
    setShowCreate(false);
    await reload();
  };

  const handleDelete = async (id: string) => {
    if (confirm("Delete this project and all its tasks?")) {
      await projectService.deleteProject(id);
      await reload();
    }
  };

  const toggleMember = (id: string) => {
    setSelectedMembers((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
    );
  };

  const getSummary = (p: Project) => {
    return aiSummaries[p.id] || "Calculating summary...";
  };

  return (
    <AppLayout>
      <div className="mb-6">
        <p className="text-lg font-semibold text-red-600">
          {isAdmin ? "Hi, admin" : "Hi, member"}
        </p>
      </div>

      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Projects</h1>
          <p className="text-sm text-muted-foreground">
            {isAdmin ? "Manage all projects" : "Projects assigned to you"}
          </p>
        </div>
        {isAdmin && (
          <Button onClick={openCreate} size="sm">
            <Plus className="mr-1 h-4 w-4" />
            New Project
          </Button>
        )}
      </div>

      {projects.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-sm text-muted-foreground">
              {isAdmin ? "No projects yet. Create one to get started." : "No projects assigned to you."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="rounded-md border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Members</TableHead>
                <TableHead>AI Summary</TableHead>
                {isAdmin && <TableHead className="w-24">Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {projects.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>
                    <button
                      onClick={() => navigate(`/projects/${p.id}`)}
                      className="flex items-center gap-1.5 text-sm font-medium text-foreground hover:underline"
                    >
                      <FolderOpen className="h-3.5 w-3.5" />
                      {p.title}
                    </button>
                  </TableCell>
                  <TableCell className="max-w-[200px] truncate text-sm text-muted-foreground">
                    {p.description}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {p.assignedMembers.map((mId) => {
                        const u = users.find((u) => u.id === mId);
                        return u ? (
                          <Badge key={mId} variant="secondary" className="text-xs font-normal">
                            {u.name}
                          </Badge>
                        ) : null;
                      })}
                    </div>
                  </TableCell>
                  <TableCell className="max-w-[250px] text-xs text-muted-foreground">
                    {getSummary(p)}
                  </TableCell>
                  {isAdmin && (
                    <TableCell>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" onClick={() => openEdit(p)}>
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(p.id)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editProject ? "Edit Project" : "New Project"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Title</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Project title" />
            </div>
            <div className="space-y-1.5">
              <Label>Description</Label>
              <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Project description" rows={3} />
            </div>
            <div className="space-y-1.5">
              <Label>Assign Members</Label>
              <div className="space-y-2 rounded border border-border p-3">
                {members.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No members available</p>
                ) : (
                  members.map((m) => (
                    <div key={m.id} className="flex items-center gap-2">
                      <Checkbox
                        id={m.id}
                        checked={selectedMembers.includes(m.id)}
                        onCheckedChange={() => toggleMember(m.id)}
                      />
                      <label htmlFor={m.id} className="text-sm text-foreground">
                        {m.name} ({m.email})
                      </label>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreate(false)}>Cancel</Button>
            <Button onClick={handleSave}>{editProject ? "Update" : "Create"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
