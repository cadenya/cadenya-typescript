import { HttpClient, RequestOptions, APIPromise } from '../core/http.js';
import { Page } from '../core/pagination.js';
import type { CreateResourceMetadata, Tool, ToolServiceListToolSetSkillsStates, ToolServiceListToolsStates, ToolSetSkill, ToolSpecParam, UpdateResourceMetadata } from '../types.js';
export interface ToolListSetSkillsParams {
    /**
     * Tool set ID. Accepts the canonical `toolset_…` form or the `external_id:<value>` form.
     */
    toolSetId: string;
    /**
     * Workspace ID.
     *
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
    /**
     * Maximum number of results to return.
     */
    limit?: number;
    /**
     * Pagination cursor from previous response.
     */
    cursor?: string;
    /**
     * Free-form search over name and description.
     */
    query?: string;
    /**
     * Filter by state. Multiple values are OR'd together. When empty, archived
     *  skills are left out.
     */
    states?: Array<ToolServiceListToolSetSkillsStates>;
    /**
     * Sort order for results (asc or desc by creation time).
     */
    sortOrder?: string;
}
export interface ToolRetrieveSetSkillParams {
    /**
     * Tool set ID. Accepts the canonical `toolset_…` form or the `external_id:<value>` form.
     */
    toolSetId: string;
    /**
     * Workspace ID.
     *
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
}
export interface ToolOmitSetSkillParams {
    /**
     * Tool set ID. Accepts the canonical `toolset_…` form or the `external_id:<value>` form.
     */
    toolSetId: string;
    /**
     * Workspace ID.
     *
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
}
export interface ToolRestoreSetSkillParams {
    /**
     * Tool set ID. Accepts the canonical `toolset_…` form or the `external_id:<value>` form.
     */
    toolSetId: string;
    /**
     * Workspace ID.
     *
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
}
export interface ToolListParams {
    /**
     * Workspace ID.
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
     * Filter expression (query param: prefix)
     */
    prefix?: string;
    /**
     * Free-form search query
     */
    query?: string;
    /**
     * Filter by tool name (exact match). Multiple values are OR'd together.
     */
    names?: Array<string>;
    /**
     * Filter by tool state. Multiple values are OR'd together.
     */
    states?: Array<ToolServiceListToolsStates>;
    /**
     * Filter by approval requirement. Omitted = no filter; true = only tools
     *  requiring approval; false = only tools not requiring approval.
     */
    requiresApproval?: boolean;
    /**
     * Filters by metadata labels. Comma-separated key=value pairs,
     *  e.g. "env=prod,team=ai". A resource matches only if every pair
     *  matches exactly (AND semantics).
     */
    labels?: string;
    /**
     * Sort order for results (asc or desc by creation time)
     */
    sortOrder?: string;
    /**
     * When set to true you may use more of your alloted API rate-limit
     */
    includeInfo?: boolean;
}
export interface ToolCreateParams {
    metadata: CreateResourceMetadata;
    spec: ToolSpecParam;
    /**
     * Workspace ID.
     *
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
}
export interface ToolRetrieveParams {
    /**
     * Workspace ID.
     *
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
}
export interface ToolDeleteParams {
    /**
     * Workspace ID.
     *
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
}
export interface ToolUpdateParams {
    /**
     * Workspace ID.
     *
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
    metadata?: UpdateResourceMetadata;
    spec?: ToolSpecParam;
    updateMask?: string;
}
export interface ToolOmitParams {
    /**
     * Workspace ID.
     *
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
}
export interface ToolRestoreParams {
    /**
     * Workspace ID.
     *
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
}
export declare class Tools {
    private readonly _client;
    constructor(_client: HttpClient);
    /**
     * List a tool set's skills
     *
     * @example
     * ```ts
     * const page = await client.toolSets.tools.listSetSkills({ toolSetId: 'tool_set_123' });
     * for await (const item of page) {
     *   // auto-fetches every page
     * }
     * ```
     */
    listSetSkills(params: ToolListSetSkillsParams, options?: RequestOptions): Promise<Page<ToolSetSkill>>;
    /**
     * Get a tool set's skill
     *
     * @example
     * ```ts
     * const toolSetSkill = await client.toolSets.tools.retrieveSetSkill('_123', { toolSetId: 'tool_set_123' });
     * ```
     */
    retrieveSetSkill(id: string, params: ToolRetrieveSetSkillParams, options?: RequestOptions): APIPromise<ToolSetSkill>;
    /**
     * Omit a tool set's skill
     *
     * @example
     * ```ts
     * const toolSetSkill = await client.toolSets.tools.omitSetSkill('_123', { toolSetId: 'tool_set_123' });
     * ```
     */
    omitSetSkill(id: string, params: ToolOmitSetSkillParams, options?: RequestOptions): APIPromise<ToolSetSkill>;
    /**
     * Restore a tool set's skill
     *
     * @example
     * ```ts
     * const toolSetSkill = await client.toolSets.tools.restoreSetSkill('_123', { toolSetId: 'tool_set_123' });
     * ```
     */
    restoreSetSkill(id: string, params: ToolRestoreSetSkillParams, options?: RequestOptions): APIPromise<ToolSetSkill>;
    /**
     * List tools
     *
     * @example
     * ```ts
     * const page = await client.toolSets.tools.list('tool_set_123');
     * for await (const item of page) {
     *   // auto-fetches every page
     * }
     * ```
     */
    list(toolSetId: string, params?: ToolListParams, options?: RequestOptions): Promise<Page<Tool>>;
    /**
     * Create a new tool
     *
     * @example
     * ```ts
     * const tool = await client.toolSets.tools.create('tool_set_123', { metadata: { name: 'sample' }, spec: { config: { http: { requestMethod: 'GET' }, type: 'http' }, description: 'sample', parameters: {  }, requiresApproval: true } });
     * ```
     */
    create(toolSetId: string, params: ToolCreateParams, options?: RequestOptions): APIPromise<Tool>;
    /**
     * Get a tool by ID
     *
     * @example
     * ```ts
     * const tool = await client.toolSets.tools.retrieve('tool_set_123', '_123');
     * ```
     */
    retrieve(toolSetId: string, id: string, params?: ToolRetrieveParams, options?: RequestOptions): APIPromise<Tool>;
    /**
     * Delete a tool
     *
     * @example
     * ```ts
     * await client.toolSets.tools.delete('tool_set_123', '_123');
     * ```
     */
    delete(toolSetId: string, id: string, params?: ToolDeleteParams, options?: RequestOptions): APIPromise<void>;
    /**
     * Update a tool
     *
     * @example
     * ```ts
     * const tool = await client.toolSets.tools.update('tool_set_123', '_123');
     * ```
     */
    update(toolSetId: string, id: string, params?: ToolUpdateParams, options?: RequestOptions): APIPromise<Tool>;
    /**
     * Omit a tool
     *
     * @example
     * ```ts
     * const tool = await client.toolSets.tools.omit('tool_set_123', '_123');
     * ```
     */
    omit(toolSetId: string, id: string, params?: ToolOmitParams, options?: RequestOptions): APIPromise<Tool>;
    /**
     * Restore a tool
     *
     * @example
     * ```ts
     * const tool = await client.toolSets.tools.restore('tool_set_123', '_123');
     * ```
     */
    restore(toolSetId: string, id: string, params?: ToolRestoreParams, options?: RequestOptions): APIPromise<Tool>;
}
//# sourceMappingURL=tools.d.ts.map