import api from "./api";

export const getTasks = async (projectId, filters = {}) => {
  const response = await api.get(`/projects/${projectId}/tasks`, {
    params: filters,
  });

  return response.data.tasks;
};

export const createTask = async (projectId, taskData) => {
  const response = await api.post(`/projects/${projectId}/tasks`, taskData);

  return response.data.task;
};

export const updateTaskStatus = async (projectId, taskId, status) => {
  const response = await api.patch(
    `/projects/${projectId}/tasks/${taskId}/status`,
    { status },
  );

  return response.data.task;
};

export const deleteTask = async (projectId, taskId) => {
  const response = await api.delete(`/projects/${projectId}/tasks/${taskId}`);

  return response.data;
};
