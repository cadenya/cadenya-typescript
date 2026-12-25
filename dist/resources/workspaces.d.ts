import { HttpClient, RequestOptions, APIPromise } from '../core/http.js';
import { Page } from '../core/pagination.js';
import type { TemporaryWorkspace, Workspace, WorkspaceMember } from '../types.js';
export interface WorkspaceListParams {
    /**
     * Maximum number of results to return
     */
    limit?: number;
    /**
     * Pagination cursor from previous response
     */
    cursor?: string;
    /**
     * Sort order for results (asc or desc by creation time)
     */
    sortOrder?: string;
    /**
     * When set to true you may use more of your alloted API rate-limit
     */
    includeInfo?: boolean;
    /**
     * Filters by metadata labels. Comma-separated key=value pairs,
     *  e.g. "env=prod,team=ai". A resource matches only if every pair
     *  matches exactly (AND semantics).
     */
    labels?: string;
}
export interface WorkspaceListMembersParams {
    /**
     * The workspace whose members will be listed (path).
     *
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
    /**
     * Maximum number of results to return
     */
    limit?: number;
    /**
     * Pagination cursor from previous response
     */
    cursor?: string;
    /**
     * Free-form search over member name and email. Case-insensitive substring
     *  match; empty returns all members.
     */
    query?: string;
}
export declare class Workspaces {
    private readonly _client;
    constructor(_client: HttpClient);
    /**
     * List workspaces
     *
     * @example
     * ```ts
     * const page = await client.workspaces.list();
     * for await (const item of page) {
     *   // auto-fetches every page
     * }
     * ```
     */
    list(params?: WorkspaceListParams, options?: RequestOptions): Promise<Page<Workspace>>;
    /**
     * List the members of a workspace
     *
     * @example
     * ```ts
     * const page = await client.workspaces.listMembers();
     * for await (const item of page) {
     *   // auto-fetches every page
     * }
     * ```
     */
    listMembers(params?: WorkspaceListMembersParams, options?: RequestOptions): Promise<Page<WorkspaceMember>>;
    /**
     * Get temporary workspace claim status
     *
     * @example
     * ```ts
     * const temporaryWorkspace = await client.workspaces.retrieveTemporary('workspace_123');
     * ```
     */
    retrieveTemporary(workspaceId: string, options?: RequestOptions): APIPromise<TemporaryWorkspace>;
}
//# sourceMappingURL=workspaces.d.ts.map