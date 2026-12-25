/** 字体由打包器换成地址。 */
declare module "*.woff2" {
  const url: string;
  export default url;
}
