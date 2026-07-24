import type {
  EntityId,
  ISODateTime,
  Difficulty,
  MealType,
  DrawAction,
} from '../shared/types';

export interface DrawFilters {
  mealTypes: MealType[];
  maxDurationMinutes?: number;
  difficulties: Difficulty[];
  cuisines: string[];
  dietaryLabels: string[];
  tags: string[];
  favoritesOnly: boolean;
  excludeRecentlyCooked: boolean;
}

export interface DrawWeightPolicy {
  favoriteMultiplier: number; // default 1.25
  neverCookedMultiplier: number; // default 1.20
  rerollPenaltyFloor: number; // default 0.60
  recentHistoryWindow: number; // default 3
}

export interface DrawReason {
  code: string;
  label: string;
}

export type RelaxedRuleCode = 'recent-history' | 'immediate-repeat';

export interface RelaxedRule {
  code: RelaxedRuleCode;
  explanation: string;
}

export interface DrawEvent {
  id: EntityId;
  filters: DrawFilters;
  policy: DrawWeightPolicy;
  eligibleDishIds: EntityId[];
  selectedDishId?: EntityId;
  weights?: Record<EntityId, number>;
  reasons: DrawReason[];
  relaxedRules: RelaxedRule[];
  action: DrawAction;
  rerollFromDrawId?: EntityId;
  createdAt: ISODateTime;
  resolvedAt?: ISODateTime;
}

export interface FilterFailureCount {
  code: string;
  label: string;
  matchingCount: number;
}

export interface DrawRelaxation {
  code: string;
  label: string;
}

export type DrawOutcome =
  | {
      kind: 'selected';
      dishId: EntityId;
      eligibleDishIds: EntityId[];
      weights: Record<EntityId, number>;
      reasons: DrawReason[];
      relaxedRules: RelaxedRule[];
    }
  | {
      kind: 'empty';
      failureCounts: FilterFailureCount[];
      suggestedRelaxations: DrawRelaxation[];
    };

export const DEFAULT_DRAW_POLICY: DrawWeightPolicy = {
  favoriteMultiplier: 1.25,
  neverCookedMultiplier: 1.2,
  rerollPenaltyFloor: 0.6,
  recentHistoryWindow: 3,
};

export const DEFAULT_DRAW_FILTERS: DrawFilters = {
  mealTypes: [],
  difficulties: [],
  cuisines: [],
  dietaryLabels: [],
  tags: [],
  favoritesOnly: false,
  excludeRecentlyCooked: true,
};
