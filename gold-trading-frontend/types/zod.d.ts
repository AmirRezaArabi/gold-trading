/* eslint-disable @typescript-eslint/no-explicit-any */
declare module "zod" {
  interface ZodType<Output = any, Input = Output> {
    parse(data: unknown): Output;
    safeParse(data: unknown): { success: boolean; data: Output; error?: any };
    optional(): ZodType<Output | undefined, Input | undefined>;
    nullable(): ZodType<Output | null, Input | null>;
    nullish(): ZodType<Output | null | undefined, Input | null | undefined>;
    array(): ZodType<Output[], Input[]>;
    min(min: number, params?: string): this;
    max(max: number, params?: string): this;
    regex(regex: RegExp, params?: string): this;
    transform<T>(fn: (arg: Output) => T): ZodType<T, Input>;
    refine(check: (arg: Output) => boolean, params?: string | { message?: string; path?: (string | number)[] }): this;
    superRefine(fn: (arg: Output, ctx: any) => void): this;
    default(def: Output): ZodType<NonNullable<Output>, Input>;
    readonly(): this;
    pipe<T extends ZodType>(target: T): T;
    brand<T extends PropertyKey = PropertyKey>(value?: T): this;
    describe(desc: string): this;
    check(...checks: any[]): this;
    _output: Output;
    _input: Input;
    _def: any;
  }

  interface ZodString extends ZodType<string, string> {
    email(params?: string): this;
    url(params?: string): this;
    uuid(params?: string): this;
    min(minLength: number, params?: string): this;
    max(maxLength: number, params?: string): this;
    length(len: number, params?: string): this;
    nonempty(params?: string): this;
    regex(regex: RegExp, params?: string): this;
    trim(): this;
    lowercase(): this;
    uppercase(): this;
    includes(value: string, params?: string): this;
    startsWith(value: string, params?: string): this;
    endsWith(value: string, params?: string): this;
  }

  interface ZodNumber extends ZodType<number, number> {
    min(min: number, params?: string): this;
    max(max: number, params?: string): this;
    int(params?: string): this;
    positive(params?: string): this;
    negative(params?: string): this;
    nonpositive(params?: string): this;
    nonnegative(params?: string): this;
    multipleOf(value: number, params?: string): this;
    step(value: number, params?: string): this;
    finite(params?: string): this;
    safe(params?: string): this;
  }

  interface ZodBoolean extends ZodType<boolean, boolean> {}

  interface ZodArray<T extends ZodType = ZodType> extends ZodType<T["_output"][], T["_input"][]> {
    min(minLength: number, params?: string): this;
    max(maxLength: number, params?: string): this;
    length(len: number, params?: string): this;
    nonempty(params?: string): ZodArray<T, T["_input"]>;
    element: T;
  }

  interface ZodObject<T extends Record<string, ZodType> = Record<string, ZodType>>
    extends ZodType<
      { [K in keyof T]: T[K]["_output"] },
      { [K in keyof T]: T[K]["_input"] }
    > {
    shape(): T;
    keyof(): ZodEnum<readonly (keyof T)[]>;
    merge<Other extends ZodObject>(other: Other): ZodObject<T & Other["_input"]>;
    pick<const Mask extends Record<keyof T, true>>(mask: Mask): ZodObject<Pick<T, keyof Mask>>;
    omit<const Mask extends Record<keyof T, true>>(mask: Mask): ZodObject<Omit<T, keyof Mask>>;
    partial(): ZodObject<{ [K in keyof T]?: T[K] }>;
    required(): ZodObject<{ [K in keyof T]-?: T[K] }>;
    extend<const U extends Record<string, ZodType>>(ext: U): ZodObject<T & U>;
  }

  interface ZodEnum<T extends readonly [string, ...string[]] = readonly [string, ...string[]]>
    extends ZodType<T[number], T[number]> {
    values: T;
  }

  interface ZodOptional<T extends ZodType> extends ZodType<T["_output"] | undefined, T["_input"] | undefined> {
    unwrap(): T;
  }

  interface ZodNullable<T extends ZodType> extends ZodType<T["_output"] | null, T["_input"] | null> {
    unwrap(): T;
  }

  interface ZodUnion<T extends readonly ZodType[] = readonly ZodType[]>
    extends ZodType<T[number]["_output"], T[number]["_input"]> {}

  type input<T extends ZodType> = T["_input"];
  type output<T extends ZodType> = T["_output"];
  type infer<T extends ZodType> = T["_output"];

  function string(params?: string): ZodString;
  function email(params?: string): ZodString;
  function number(params?: string): ZodNumber;
  function boolean(params?: string): ZodBoolean;
  function object<T extends Record<string, ZodType>>(shape: T, params?: string): ZodObject<T>;
  function array<T extends ZodType>(element: T, params?: string): ZodArray<T>;
  function literal<T extends string | number | boolean>(value: T, params?: string): ZodType<T, T>;
  function enum_<T extends readonly [string, ...string[]]>(values: T, params?: string): ZodEnum<T>;
  function union<T extends readonly ZodType[]>(types: T, params?: string): ZodUnion<T>;
  function nullable<T extends ZodType>(type: T): ZodNullable<T>;
  function optional<T extends ZodType>(type: T): ZodOptional<T>;
  function nullish<T extends ZodType>(type: T): ZodOptional<ZodNullable<T>>;
  function record<Key extends string, Value extends ZodType>(keyType: Key, valueType: Value, params?: string): ZodType<Record<Key, Value["_output"]>>;
  function date(params?: string): ZodType<Date, Date>;
  function any(): ZodType<any, any>;
  function unknown(): ZodType<unknown, unknown>;
  function never(): ZodType<never, never>;
  function _void(): ZodType<void, void>;
  function discriminatedUnion<D extends string, T extends Record<string, ZodType>>(discriminator: D, types: T): ZodType<any>;
  function intersection<A extends ZodType, B extends ZodType>(a: A, b: B): ZodType<A["_output"] & B["_output"], A["_input"] & B["_input"]>;

  const coerce: {
    string(): ZodString;
    number(): ZodNumber;
    boolean(): ZodBoolean;
    date(): ZodType<Date, Date>;
  };

  namespace ZodFirstPartyTypeKind {}

  export {
    ZodType,
    ZodString,
    ZodNumber,
    ZodBoolean,
    ZodArray,
    ZodObject,
    ZodEnum,
    ZodOptional,
    ZodNullable,
    ZodUnion,
    input,
    output,
    infer,
    string,
    email,
    number,
    boolean,
    object,
    array,
    literal,
    enum_ as enum,
    union,
    nullable,
    optional,
    nullish,
    record,
    date,
    any,
    unknown,
    never,
    _void as void,
    discriminatedUnion,
    intersection,
    coerce,
    ZodFirstPartyTypeKind,
  };

  const z: {
    string: typeof string;
    email: typeof email;
    number: typeof number;
    boolean: typeof boolean;
    object: typeof object;
    array: typeof array;
    literal: typeof literal;
    enum: typeof enum_;
    union: typeof union;
    nullable: typeof nullable;
    optional: typeof optional;
    nullish: typeof nullish;
    record: typeof record;
    date: typeof date;
    any: typeof any;
    unknown: typeof unknown;
    never: typeof never;
    void: typeof _void;
    discriminatedUnion: typeof discriminatedUnion;
    intersection: typeof intersection;
    coerce: typeof coerce;
    ZodFirstPartyTypeKind: typeof ZodFirstPartyTypeKind;
  };
  export { z };
  export default z;
}

declare module "zod/v4/classic" {
  export * from "zod";
  import { z as _z } from "zod";
  export const z: typeof _z;
  export default _z;
}
