/** 图片由打包器换成地址。 */
declare module "*.webp" {
  const url: string;
  export default url;
}
