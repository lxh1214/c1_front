// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { defineMock } from "vite-plugin-mock-dev-server";

/**
 * 碳排因子模块 Mock 配置
 *
 * 控制说明：
 * - 如果某个接口需要走 Mock，在此文件中添加对应的配置
 * - 如果某个接口需要走真实后端，删除或注释掉对应的配置
 * - 修改后需要重启开发服务器
 */

// Mock 数据：根据 SQL 数据创建
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const mockEmissionFactors = [
  {
    factorCode: "EF001",
    factorLabel: "电力碳排放系数",
    emissionStage: 1,
    factorValue: 0.581,
    factorUnit: 1,
    region: 5,
    source: "许继厂抽样数据",
    dataYear: "2022",
    createTime: "2022-12-03 14:00:00"
  },
  {
    factorCode: "EF011",
    factorLabel: "水能碳排放系数",
    emissionStage: 1,
    factorValue: 1.82,
    factorUnit: 5,
    region: 6,
    source: "许继厂抽样数据",
    dataYear: "2023",
    createTime: "2023-12-01 09:00:00"
  },
  {
    factorCode: "EF012",
    factorLabel: "普通碳钢",
    emissionStage: 1,
    factorValue: 2.5,
    factorUnit: 3,
    region: 6,
    source: "2024中国产品全生命周期温室气体排放系数库（CPCD）",
    dataYear: "2024",
    createTime: "2024-12-22 00:00:00"
  },
  {
    factorCode: "EF002",
    factorLabel: "汽车柴油",
    emissionStage: 2,
    factorValue: 1.184,
    factorUnit: 3,
    region: 6,
    source: "2024中国产品全生命周期温室气体排放系数库（CPCD）",
    dataYear: "2024",
    createTime: "2024-12-01 09:00:00"
  },
  {
    factorCode: "EF003",
    factorLabel: "天然气碳排放系数",
    emissionStage: 2,
    factorValue: 2.0748,
    factorUnit: 3,
    region: 3,
    source: "许继厂抽样数据",
    dataYear: "2024",
    createTime: "2024-12-03 14:00:00"
  },
  {
    factorCode: "EF100",
    factorLabel: "褐煤",
    emissionStage: 1,
    factorValue: 0.11,
    factorUnit: 3,
    region: 3,
    source: "2024中国产品全生命周期温室气体排放系数库（CPCD）",
    dataYear: "2024",
    createTime: "2024-12-10 09:00:00"
  },
  {
    factorCode: "EF101",
    factorLabel: "褐煤",
    emissionStage: 2,
    factorValue: 1.39,
    factorUnit: 3,
    region: 3,
    source: "2024中国产品全生命周期温室气体排放系数库（CPCD）",
    dataYear: "2024",
    createTime: "2024-12-10 09:00:00"
  },
  {
    factorCode: "EF102",
    factorLabel: "聚酯树脂",
    emissionStage: 1,
    factorValue: 72.65,
    factorUnit: 3,
    region: 6,
    source: "2024中国产品全生命周期温室气体排放系数库（CPCD）",
    dataYear: "2024",
    createTime: "2024-12-10 09:00:00"
  },
  {
    factorCode: "EF020",
    factorLabel: "天然气",
    emissionStage: 1,
    factorValue: 0.64,
    factorUnit: 6,
    region: 3,
    source: "2024中国产品全生命周期温室气体排放系数库（CPCD）",
    dataYear: "2024",
    createTime: "2024-12-10 10:00:00"
  },
  {
    factorCode: "EF021",
    factorLabel: "天然气",
    emissionStage: 2,
    factorValue: 2.16,
    factorUnit: 6,
    region: 3,
    source: "2024中国产品全生命周期温室气体排放系数库（CPCD）",
    dataYear: "2024",
    createTime: "2024-12-10 10:00:00"
  }
];

// 暂时注释掉 Mock 配置，使用真实后端接口
// export default defineMock([
//   {
//     url: "/api/carbon/getAllFactors",
//     method: "GET",
//     delay: 100, // 延迟 100 毫秒，模拟网络请求
//     body: () => ({
//       code: 200,
//       msg: "失败",
//       data: mockEmissionFactors
//     })
//   },
//   {
//     url: "/api/carbon/getupstreamEmissionFactors",
//     method: "GET",
//     delay: 100,
//     body: () => ({
//       code: 200,
//       msg: "成功",
//       // 过滤出上游排放因子（emissionStage === 1）
//       data: mockEmissionFactors.filter(factor => factor.emissionStage === 1)
//     })
//   },
//   {
//     url: "/api/carbon/getuseEmissionFactors",
//     method: "GET",
//     delay: 100,
//     body: () => ({
//       code: 200,
//       msg: "成功",
//       // 过滤出使用阶段排放因子（emissionStage === 2）
//       data: mockEmissionFactors.filter(factor => factor.emissionStage === 2)
//     })
//   }
// ]);
