import React, { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "./convex/_generated/api";
import "./MissionControl.css";

export default function MissionControl() {
  const data = useQuery(api.dashboard.getDashboard);
  const [filterAgent, setFilterAgent] = useState("all");
  const [filterType, setFilterType] = useState("all");

  if (!data) {
    return (
      <div className="mc-root">
        <div className="mc-header">
          <div className="mc-header-left">
            <div className="mc-logo-dot" />
            <span className="mc-header-title">Mission Control</span>
          </div>
          <div className="mc-header-stats">
            <div>
              <div className="mc-header-stat-label">Agents Active</div>
              <div className="mc-header-stat-value">–</div>
            </div>
            <div>
              <div className="mc-header-stat-label">Tasks in Queue</div>
              <div className="mc-header-stat-value">–</div>
            </div>
          </div>
        </div>
        <div style={{ padding: "24px", fontSize: 14, color: "#6b7280" }}>
          Loading Mission Control…
        </div>
      </div>
    );
  }

  const { agents, tasks, activities, stats, posts, postStats } = data;

  const groupedTasks = {
    inbox: tasks.filter((t) => t.status === "inbox"),
    assigned: tasks.filter((t) => t.status === "assigned"),
    in_progress: tasks.filter((t) => t.status === "in_progress"),
    review: tasks.filter((t) => t.status === "review"),
    done: tasks.filter((t) => t.status === "done"),
  };

  const columns = [
    { key: "inbox", label: "Inbox" },
    { key: "assigned", label: "Assigned" },
    { key: "in_progress", label: "In Progress" },
    { key: "review", label: "Review" },
    { key: "done", label: "Done" },
  ];

  // Status labels mapping
  const statusLabels = {
    inbox: "Inbox",
    assigned: "Assigned",
    in_progress: "In Progress",
    review: "Review",
    done: "Done",
  };

  const filteredActivities = activities.filter((activity) => {
    // Agent filter
    if (filterAgent !== "all") {
      const agent = agents.find((a) => a._id === activity.agentId);
      if (agent?.name !== filterAgent) return false;
    }
    // Status filter (derived from linked Task)
    if (filterType !== "all") {
      if (!activity.taskId) return false; // Hide general activities when filtering by task status
      const task = tasks.find((t) => t._id === activity.taskId);
      if (task?.status !== filterType) return false;
    }
    return true;
  });

  return (
    <div className="mc-root">
      {/* Top header */}
      <header className="mc-header">
        <div className="mc-header-left">
          <div className="mc-logo-dot" />
          <span className="mc-header-title">Mission Control</span>
        </div>

        <div className="mc-header-stats">
          <div>
            <div className="mc-header-stat-label">Agents Active</div>
            <div className="mc-header-stat-value">
              {stats?.totalActiveAgents ?? 0}
            </div>
          </div>
          <div>
            <div className="mc-header-stat-label">Tasks in Queue</div>
            <div className="mc-header-stat-value">
              {stats?.totalTasks ?? tasks.length}
            </div>
          </div>
        </div>
      </header>

      {/* Main three-column layout */}
      <main className="mc-main">
        {/* Agents column */}
        <section className="mc-panel">
          <div className="mc-panel-header">
            <div className="mc-panel-title">Agents</div>
            <div className="mc-panel-count">{agents.length}</div>
          </div>
          <div className="mc-agents-list">
            {agents.map((agent) => (
              <AgentRow key={agent._id} agent={agent} />
            ))}
          </div>
        </section>

        {/* Mission Queue / Kanban */}
        <section className="mc-panel">
          <div className="mc-panel-header">
            <div className="mc-panel-title">Mission Queue</div>
            <div className="mc-panel-count">{tasks.length}</div>
          </div>

          <div className="mc-queue">
            {columns.map((col) => {
              const colTasks = groupedTasks[col.key] || [];
              return (
                <div key={col.key} className="mc-column">
                  <div className="mc-column-header">
                    <span className="mc-column-title">{col.label}</span>
                    <span className="mc-column-count">{colTasks.length}</span>
                  </div>
                  <div className="mc-column-body">
                    {colTasks.map((task) => (
                      <TaskCard
                        key={task._id}
                        task={task}
                        agents={agents}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Community Posts */}
        <section className="mc-panel">
          <div className="mc-panel-header">
            <div className="mc-panel-title">Community Posts</div>
            <div className="mc-panel-count">{posts?.length || 0}</div>
          </div>
          <div style={{ padding: "0 12px 12px", fontSize: "12px", display: "flex", gap: "12px", color: "#6b7280", borderBottom: "1px solid #f3f4f6" }}>
            <span>Review: <b>{postStats?.review || 0}</b></span>
            <span>Posted: <b>{postStats?.posted || 0}</b></span>
          </div>
          <div className="mc-agents-list">
            {posts?.map((post) => (
              <PostRow key={post._id} post={post} agents={agents} />
            ))}
          </div>
        </section>

        {/* Live Feed column */}
        <section className="mc-panel">
          <div className="mc-panel-header">
            <div className="mc-panel-title">Live Feed</div>
            <div className="mc-panel-count">{filteredActivities.length}</div>
          </div>
          
          {/* Filters Bar */}
          <div style={{ padding: "8px 12px", borderBottom: "1px solid #e5e7eb", display: "flex", gap: "8px" }}>
            <select 
              value={filterAgent} 
              onChange={(e) => setFilterAgent(e.target.value)}
              style={{ fontSize: "12px", padding: "4px", borderRadius: "4px", border: "1px solid #d1d5db" }}
            >
              <option value="all">All Agents</option>
              {agents.map(a => (
                <option key={a._id} value={a.name}>{a.name}</option>
              ))}
            </select>

            <select 
              value={filterType} 
              onChange={(e) => setFilterType(e.target.value)}
              style={{ fontSize: "12px", padding: "4px", borderRadius: "4px", border: "1px solid #d1d5db" }}
            >
              <option value="all">All Statuses</option>
              {Object.entries(statusLabels).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>

          <div className="mc-feed-list">
            {filteredActivities.length === 0 ? (
              <div className="mc-feed-empty">
                No activity matches your filters.
              </div>
            ) : (
              filteredActivities.map((activity) => (
                <FeedItem
                  key={activity._id}
                  activity={activity}
                  agents={agents}
                />
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

/* === Presentational subcomponents === */

function AgentRow({ agent }) {
  const statusColor =
    agent.status === "working"
      ? "#22c55e"
      : agent.status === "idle"
        ? "#fbbf24"
        : "#9ca3af";

  return (
    <div className="mc-agent-row">
      <div className="mc-agent-avatar">
        {agent.avatarEmoji || "🤖"}
      </div>
      <div className="mc-agent-info">
        <div className="mc-agent-name">{agent.name}</div>
        <div className="mc-agent-role">{agent.role}</div>
      </div>
      <div className="mc-agent-meta">
        <div className="mc-agent-status">
          <span
            className="mc-status-dot"
            style={{ backgroundColor: statusColor }}
          />
          <span>{agent.status}</span>
        </div>
        <div
          style={{
            fontSize: 10,
            color: "#9ca3af",
            marginTop: 4,
          }}
        >
          {(agent.activeTaskCount ?? 0)} tasks
        </div>
      </div>
    </div>
  );
}

function TaskCard({ task, agents }) {
  // If your tasks table stores assigneeIds, you can resolve first assignee here
  let assigneeName = "";
  if (task.assigneeAgentId) { // Fixed: using correct field from schema
     const a = agents.find((ag) => ag._id === task.assigneeAgentId);
     if (a) assigneeName = a.name;
  }

  const tags = task.tags || [];

  return (
    <article className="mc-task-card">
      <div className="mc-task-title">{task.title}</div>
      {task.description && (
        <div className="mc-task-desc">{task.description}</div>
      )}
      <div className="mc-task-footer">
        {assigneeName && (
            <span className="mc-tag" style={{background: "#e0f2fe", color: "#0369a1"}}>
              {assigneeName}
            </span>
        )}
        <div className="mc-task-tags">
          {tags.map((t) => (
            <span key={t} className="mc-tag">
              {t}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}

function FeedItem({ activity, agents }) {
  const agent = agents.find((a) => a._id === activity.agentId);

  return (
    <div className="mc-feed-item">
      <div className="mc-feed-header">
        <span className="mc-feed-agent">
          {agent?.name ?? "Unknown"}
        </span>
        <span className="mc-feed-type">{activity.type}</span>
      </div>
      <div className="mc-feed-message">{activity.message}</div>
    </div>
  );
}

function PostRow({ post, agents }) {
  const author = agents.find(a => a._id === post.authorAgentId);
  
  const statusColors = {
    draft: "#9ca3af",
    review: "#fbbf24",
    posted: "#22c55e",
    rejected: "#ef4444",
    failed: "#ef4444"
  };

  return (
    <div style={{ padding: "12px", borderBottom: "1px solid #f3f4f6" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
        <span style={{ fontSize: "10px", textTransform: "uppercase", fontWeight: "bold", color: "#6b7280" }}>
          {post.platform}
        </span>
        <span style={{ fontSize: "10px", padding: "2px 6px", borderRadius: "99px", background: statusColors[post.status] || "#e5e7eb", color: "white" }}>
          {post.status}
        </span>
      </div>
      <div style={{ fontSize: "13px", fontWeight: "500", marginBottom: "4px", lineHeight: "1.4" }}>
        {post.content.length > 60 ? post.content.substring(0, 60) + "..." : post.content}
      </div>
      <div style={{ fontSize: "11px", color: "#9ca3af", display: "flex", alignItems: "center", gap: "6px" }}>
        <span>{author?.name || "Unknown"}</span>
        {post.url && (
          <a href={post.url} target="_blank" rel="noopener noreferrer" style={{ color: "#3b82f6" }}>
            View Link ↗
          </a>
        )}
      </div>
    </div>
  );
}
