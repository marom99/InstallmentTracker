import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { Installment, InsertInstallment, UpdateInstallment } from "@shared/schema";

const QUERY_KEY = "/api/installments";

export function useInstallments() {
  return useQuery<Installment[]>({
    queryKey: [QUERY_KEY],
  });
}

export function useInstallment(id: string) {
  return useQuery<Installment>({
    queryKey: [QUERY_KEY, id],
    enabled: !!id,
  });
}

export function useCreateInstallment() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: InsertInstallment) => {
      const response = await apiRequest("POST", "/api/installments", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
    },
  });
}

export function useUpdateInstallment() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: UpdateInstallment) => {
      const { id, ...updates } = data;
      const response = await apiRequest("PUT", `/api/installments/${id}`, updates);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
    },
  });
}

export function useDeleteInstallment() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("DELETE", `/api/installments/${id}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
    },
  });
}

export function useDeleteInstallments() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (ids: string[]) => {
      const response = await apiRequest("DELETE", "/api/installments", { ids });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
    },
  });
}

export function usePayInstallment() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("POST", `/api/installments/${id}/pay`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
    },
  });
}

export function useImportCSV() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (csvData: string) => {
      const response = await apiRequest("POST", "/api/installments/import", { csvData });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
    },
  });
}

export function useExportCSV() {
  return useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/installments/export');
      if (!response.ok) {
        throw new Error('Export failed');
      }
      return response.blob();
    },
  });
}

export function useDownloadTemplate() {
  return useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/installments/template');
      if (!response.ok) {
        throw new Error('Template download failed');
      }
      return response.blob();
    },
  });
}

export function usePayInstallments() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (ids: string[]) => {
      const response = await apiRequest("POST", "/api/installments/pay", { ids });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
    },
  });
}
