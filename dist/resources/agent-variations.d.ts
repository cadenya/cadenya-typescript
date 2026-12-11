import { HttpClient, RequestOptions, APIPromise } from '../core/http.js';
import { Page } from '../core/pagination.js';
import type { AddAgentVariationAssignmentRequestParam, AddAgentVariationSkillRequestExecution2, AgentVariation, AgentVariationSpec, CreateResourceMetadata, RemoveAgentVariationAssignmentRequestParam, UpdateAgentVariationSkillRequestExecution2, UpdateResourceMetadata } from '../types.js';
export interface AgentVariationListParams {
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
     * Sort order for results (asc or desc by creation time)
     */
    sortOrder?: string;
    /**
     * When true, the `info` field on each returned variation is populated.
     *  Requests with this flag count more against your rate limit.
     */
    includeInfo?: boolean;
    /**
     * Filters by metadata labels. Comma-separated key=value pairs,
     *  e.g. "env=prod,team=ai". A resource matches only if every pair
     *  matches exactly (AND semantics).
     */
    labels?: string;
}
export interface AgentVariationCreateParams {
    metadata: CreateResourceMetadata;
    spec: AgentVariationSpec;
    /**
     * Workspace ID.
     *
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
}
export interface AgentVariationRetrieveParams {
    /**
     * Workspace ID.
     *
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
}
export interface AgentVariationDeleteParams {
    /**
     * Workspace ID.
     *
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
}
export interface AgentVariationUpdateParams {
    /**
     * Workspace ID.
     *
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
    metadata?: UpdateResourceMetadata;
    spec?: AgentVariationSpec;
    /**
     * Fields to update. Assignment lists are replaced as a whole, never merged.
     *  Select spec.assignments or spec.skill_assignments to replace/clear
     *  one list. Selecting spec replaces the entire spec (including omitted lists);
     *  * replaces all mutable fields. Element/index paths are not supported.
     *  Without a mask, infer paths from non-empty fields: non-empty assignment
     *  lists replace existing lists, while omitted/empty lists remain unchanged.
     *  To clear a list, explicitly include its path in the mask.
     */
    updateMask?: string;
}
export type AgentVariationAddAssignmentParams = AddAgentVariationAssignmentRequestParam & {
    /**
     * Workspace ID.
     *
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
};
export interface AgentVariationAddSkillParams {
    /**
     * Skill to assign. Accepts the canonical `agentskill_…` form or the `external_id:<value>` form.
     */
    skillId: string;
    /**
     * Workspace ID.
     *
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
    /**
     * How the skill runs on this variation. Unset means inline.
     */
    execution?: AddAgentVariationSkillRequestExecution2;
}
export type AgentVariationRemoveAssignmentParams = RemoveAgentVariationAssignmentRequestParam & {
    /**
     * Workspace ID.
     *
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
};
export interface AgentVariationRemoveSkillParams {
    /**
     * Skill to remove. Accepts the canonical `agentskill_…` form or the `external_id:<value>` form.
     */
    skillId: string;
    /**
     * Workspace ID.
     *
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
}
export interface AgentVariationUpdateSkillParams {
    /**
     * Skill whose assignment changes. Accepts the canonical `agentskill_…` form or the `external_id:<value>` form.
     */
    skillId: string;
    /**
     * How the skill runs on this variation from now on. Objectives already
     *  running keep the mode they started with.
     */
    execution: UpdateAgentVariationSkillRequestExecution2;
    /**
     * Workspace ID.
     *
     * Defaults to the client-level `workspaceId` option or the CADENYA_WORKSPACE_ID environment variable.
     */
    workspaceId?: string;
}
export declare class AgentVariations {
    private readonly _client;
    constructor(_client: HttpClient);
    /**
     * List variations
     *
     * @example
     * ```ts
     * const page = await client.agents.variations.list('agent_123');
     * for await (const item of page) {
     *   // auto-fetches every page
     * }
     * ```
     */
    list(agentId: string, params?: AgentVariationListParams, options?: RequestOptions): Promise<Page<AgentVariation>>;
    /**
     * Create a new variation
     *
     * @example
     * ```ts
     * const agentVariation = await client.agents.variations.create('agent_123', { metadata: { name: 'sample' }, spec: {  } });
     * ```
     */
    create(agentId: string, params: AgentVariationCreateParams, options?: RequestOptions): APIPromise<AgentVariation>;
    /**
     * Get a variation by ID
     *
     * @example
     * ```ts
     * const agentVariation = await client.agents.variations.retrieve('agent_123', '_123');
     * ```
     */
    retrieve(agentId: string, id: string, params?: AgentVariationRetrieveParams, options?: RequestOptions): APIPromise<AgentVariation>;
    /**
     * Delete a variation
     *
     * @example
     * ```ts
     * await client.agents.variations.delete('agent_123', '_123');
     * ```
     */
    delete(agentId: string, id: string, params?: AgentVariationDeleteParams, options?: RequestOptions): APIPromise<void>;
    /**
     * Update a variation
     *
     * @example
     * ```ts
     * const agentVariation = await client.agents.variations.update('agent_123', '_123');
     * ```
     */
    update(agentId: string, id: string, params?: AgentVariationUpdateParams, options?: RequestOptions): APIPromise<AgentVariation>;
    /**
     * Add an assignment to a variation
     *
     * @example
     * ```ts
     * const agentVariation = await client.agents.variations.addAssignment('agent_123', 'variation_123', { toolId: 'sample', type: 'toolId' });
     * ```
     */
    addAssignment(agentId: string, variationId: string, params: AgentVariationAddAssignmentParams, options?: RequestOptions): APIPromise<AgentVariation>;
    /**
     * Assign a skill to a variation
     *
     * @example
     * ```ts
     * const agentVariation = await client.agents.variations.addSkill('agent_123', 'variation_123', { skillId: 'sample' });
     * ```
     */
    addSkill(agentId: string, variationId: string, params: AgentVariationAddSkillParams, options?: RequestOptions): APIPromise<AgentVariation>;
    /**
     * Remove an assignment from a variation
     *
     * @example
     * ```ts
     * const agentVariation = await client.agents.variations.removeAssignment('agent_123', 'variation_123', { toolId: 'sample', type: 'toolId' });
     * ```
     */
    removeAssignment(agentId: string, variationId: string, params: AgentVariationRemoveAssignmentParams, options?: RequestOptions): APIPromise<AgentVariation>;
    /**
     * Remove a skill assignment from a variation
     *
     * @example
     * ```ts
     * const agentVariation = await client.agents.variations.removeSkill('agent_123', 'variation_123', { skillId: 'sample' });
     * ```
     */
    removeSkill(agentId: string, variationId: string, params: AgentVariationRemoveSkillParams, options?: RequestOptions): APIPromise<AgentVariation>;
    /**
     * Update a variation's skill assignment
     *
     * @example
     * ```ts
     * const agentVariation = await client.agents.variations.updateSkill('agent_123', 'variation_123', { skillId: 'sample', execution: 'SKILL_EXECUTION_INLINE' });
     * ```
     */
    updateSkill(agentId: string, variationId: string, params: AgentVariationUpdateSkillParams, options?: RequestOptions): APIPromise<AgentVariation>;
}
//# sourceMappingURL=agent-variations.d.ts.map