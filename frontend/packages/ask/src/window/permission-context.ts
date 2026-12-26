// 等用户答的请求（许可、反问）：工具卡片、过程收成一行、「AI 想问你」都从这里看。单独一个文件，免得互相引用成圈。
import { createContext } from "react";

import type { AskRequests } from "../acp/permissions.js";

export const PermissionContext = createContext<AskRequests | null>(null);
