// import type { AxiosInstance, AxiosResponse } from "axios";
// import type { Product } from "@/api/interface";

// // 根据产品信息打补丁，增加 productType 字段
// function patchProductType(list: any[]): Product.ResProduct[] {
//   if (!Array.isArray(list)) return list as Product.ResProduct[];

//   return list.map((item: any) => {
//     const isCasting = typeof item.productName === "string" && item.productName.includes("铸造件");

//     const productType = isCasting ? 2 : 1; // 1=装配产品 2=原子产品（仅铸造件）

//     return {
//       productType,
//       ...item
//     } as Product.ResProduct;
//   });
// }

// /**
//  * 对 axios 实例安装"产品类型补丁"mock 拦截器
//  */
// export function setupProductTypeMock(axiosInstance: AxiosInstance) {
//   axiosInstance.interceptors.response.use(
//     (response: AxiosResponse) => {
//       const url = response.config.url || "";

//       // 匹配产品相关的接口
//       if (url.includes("/getAllProducts") && response.data) {
//         const res = response.data;

//         // 处理数组格式的返回
//         if (Array.isArray(res.data)) {
//           res.data = patchProductType(res.data);
//         } else if (Array.isArray(res.data?.records)) {
//           // 分页返回格式 { data: { records: [...] } }
//           res.data.records = patchProductType(res.data.records);
//         }

//         response.data = res;
//       }

//       // 匹配根据项目ID获取产品信息的接口
//       if (url.includes("/getProductByProjectById") && response.data) {
//         const res = response.data;

//         // 处理单个产品对象
//         if (res.data && typeof res.data === "object" && !Array.isArray(res.data)) {
//           const isCasting = typeof res.data.productName === "string" && res.data.productName.includes("铸造件");
//           res.data = {
//             ...res.data,
//             productType: isCasting ? 2 : 1 // 2=原子产品，1=装配产品
//           };
//         }

//         response.data = res;
//       }

//       return response;
//     },
//     error => {
//       return Promise.reject(error);
//     }
//   );
// }
