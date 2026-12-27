/** The words the rules share: a value found in a design, a variable, a token, and a suggestion. */

/** What a value is used for. */
export type Kind =
  | 'text-color' | 'fill' | 'stroke'
  | 'padding' | 'gap' | 'radius'
  | 'font-family' | 'font-size' | 'font-weight' | 'line-height' | 'letter-spacing';

/** A color with parts from 0 to 1, as in Figma. */
export interface Rgba { r: number; g: number; b: number; a: number }
/** A color, a number in px, or a font name. */
export type Value = number | string | Rgba;
/** Figma's name for the type of a variable. */
export type VarType = 'COLOR' | 'FLOAT' | 'STRING';

/** One place in the document that holds a value. */
export interface Usage {
  nodeId: string;
  nodeName: string;
  kind: Kind;
  value: Value;
  /** Node or text field the value lives in, for example `paddingLeft`, `fills`, `fontSize`. */
  field: string;
  paintIndex?: number;
  start?: number;
  end?: number;
  /** Character count for text, otherwise 1. */
  weight?: number;
  scope: string;
  /** Words from the layer and its nearest parents that say what it is, for example `form`, `hover`. */
  hints: string[];
  locked: boolean;
  inInstance: boolean;
  missingFont: boolean;
  /** Variable id this value is already linked to, or `style`. Only set when linked values were asked for. */
  linked?: string;
}

/** Something found that the plugin cannot link, shown for information. */
export interface Notice { nodeId: string; nodeName: string; message: string }

/** A variable as the rules need it. */
export interface VarInfo {
  id: string;
  name: string;
  collection: string;
  type: VarType;
  /** Value in the default mode, aliases followed. */
  value: Value;
  isAlias: boolean;
  scopes: string[];
  remote: boolean;
  modes: number;
  codeSyntax?: string;
}

/** A variable of the standard set, which may not exist in the file yet. */
export interface Token {
  name: string;
  type: VarType;
  value: Value;
  /** Name of the token this one points at. */
  alias?: string;
  scopes: string[];
  code: string;
  tier: 'primitive' | 'semantic';
}

/** The variable a value will point at: one that exists, or one to create. */
export type Target =
  | { type: 'existing'; id: string; name: string }
  | { type: 'create'; token: Token };

/** The answer for one value. `exact` means that linking does not change the look. */
export interface Suggestion {
  target: Target | null;
  exact: boolean;
  /** True when a person does not need to look at it first. */
  confident: boolean;
  note: string;
  alternatives: { id: string; name: string }[];
}

/** Equal values with the same suggestion, shown as one line. */
export interface Row extends Suggestion {
  id: string;
  kind: Kind;
  value: Value;
  usages: Usage[];
}
