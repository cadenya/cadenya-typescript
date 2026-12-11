import { HttpClient, RequestOptions, APIPromise } from '../core/http.js';
import { Page } from '../core/pagination.js';
import type { AgentSkill, AgentSkillDetail, AgentSkillSpec, CreateResourceMetadata, UpdateResourceMetadata } from '../types.js';
export interface AgentSkillListParams {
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
     * Return only skills with exactly this key.
     */
    key?: string;
    /**
     * Free-form search over name, key and description.
     */
    query?: string;
    /**
     * Filters by metadata labels. Comma-separated key=value pairs,
     *  e.g. "env=prod,team=ai". A resource matches only if every pair
     *  matches exactly (AND semantics).
     */
    labels?: string;
    /**
     * Sort order for results (asc or desc by creation time).
     */
    sortOrder?: string;
}
export interface AgentSkillCreateParams {
    metadata: CreateResourceMetadata;
    spec: AgentSkillSpec;
    /**
     * The skill's body, as Markdown. 1 byte to 100 KiB.
     */
    content: string;
    /**
     * Workspace ID.
     *
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
}
export interface AgentSkillRetrieveParams {
    /**
     * Workspace ID.
     *
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
}
export interface AgentSkillDeleteParams {
    /**
     * Workspace ID.
     *
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
}
export interface AgentSkillUpdateParams {
    /**
     * Workspace ID.
     *
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
    metadata?: UpdateResourceMetadata;
    spec?: AgentSkillSpec;
    /**
     * A new body, as Markdown. 1 byte to 100 KiB. Leave it unset to keep the
     *  body as it is.
     */
    content?: string;
    /**
     * Fields of metadata and spec to update.
     */
    updateMask?: string;
}
export declare class AgentSkills {
    private readonly _client;
    constructor(_client: HttpClient);
    /**
     * List skills
     *
     * @example
     * ```ts
     * const page = await client.agents.skills.list('agent_123');
     * for await (const item of page) {
     *   // auto-fetches every page
     * }
     * ```
     */
    list(agentId: string, params?: AgentSkillListParams, options?: RequestOptions): Promise<Page<AgentSkill>>;
    /**
     * Create a new skill
     *
     * @example
     * ```ts
     * const agentSkillDetail = await client.agents.skills.create('agent_123', { metadata: { name: 'sample' }, spec: { description: 'sample', key: 'sample' }, content: 'sample' });
     * ```
     */
    create(agentId: string, params: AgentSkillCreateParams, options?: RequestOptions): APIPromise<AgentSkillDetail>;
    /**
     * Get a skill by ID
     *
     * @example
     * ```ts
     * const agentSkillDetail = await client.agents.skills.retrieve('agent_123', '_123');
     * ```
     */
    retrieve(agentId: string, id: string, params?: AgentSkillRetrieveParams, options?: RequestOptions): APIPromise<AgentSkillDetail>;
    /**
     * Delete a skill
     *
     * @example
     * ```ts
     * await client.agents.skills.delete('agent_123', '_123');
     * ```
     */
    delete(agentId: string, id: string, params?: AgentSkillDeleteParams, options?: RequestOptions): APIPromise<void>;
    /**
     * Update a skill
     *
     * @example
     * ```ts
     * const agentSkillDetail = await client.agents.skills.update('agent_123', '_123');
     * ```
     */
    update(agentId: string, id: string, params?: AgentSkillUpdateParams, options?: RequestOptions): APIPromise<AgentSkillDetail>;
}
//# sourceMappingURL=agent-skills.d.ts.map