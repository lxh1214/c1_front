import { ref } from "vue";

import { Process } from "@/api/interface";

export const processList = ref<Partial<Process.ResProcess>[]>([
  {
    id: "1",
    processId: "GX001",
    processName: "焊接",
    equipmentId: "1",
    description: "这是一个焊接工序",
    createTime: "2023-12-01 10:00:00"
  },
  {
    id: "2",
    processId: "GX002",
    processName: "装配",
    equipmentId: "2",
    description: "这是一个装配工序",
    createTime: "2023-12-02 11:30:00"
  },
  {
    id: "3",
    processId: "GX003",
    processName: "喷涂",
    equipmentId: "3",
    description: "这是一个喷涂工序",
    createTime: "2023-12-03 14:00:00"
  },
  {
    id: "4",
    processId: "GX004",
    processName: "折弯",
    equipmentId: "4",
    description: "这是一个折弯工序",
    createTime: "2023-12-03 14:00:00"
  },
  {
    id: "5",
    processId: "GX001",
    processName: "焊接",
    equipmentId: "1",
    description: "这是一个焊接工序",
    createTime: "2023-12-01 10:00:00"
  },
  {
    id: "6",
    processId: "GX002",
    processName: "装配",
    equipmentId: "2",
    description: "这是一个装配工序",
    createTime: "2023-12-02 11:30:00"
  },
  {
    id: "7",
    processId: "GX003",
    processName: "喷涂",
    equipmentId: "3",
    description: "这是一个喷涂工序",
    createTime: "2023-12-03 14:00:00"
  },
  {
    id: "8",
    processId: "GX004",
    processName: "折弯",
    equipmentId: "4",
    description: "这是一个折弯工序",
    createTime: "2023-12-03 14:00:00"
  },
  {
    id: "9",
    processId: "GX001",
    processName: "焊接",
    equipmentId: "1",
    description: "这是一个焊接工序",
    createTime: "2023-12-01 10:00:00"
  },
  {
    id: "10",
    processId: "GX002",
    processName: "装配",
    equipmentId: "2",
    description: "这是一个装配工序",
    createTime: "2023-12-02 11:30:00"
  },
  {
    id: "11",
    processId: "GX003",
    processName: "喷涂",
    equipmentId: "3",
    description: "这是一个喷涂工序",
    createTime: "2023-12-03 14:00:00"
  },
  {
    id: "12",
    processId: "GX004",
    processName: "折弯",
    equipmentId: "4",
    description: "这是一个折弯工序",
    createTime: "2023-12-03 14:00:00"
  }
]);
