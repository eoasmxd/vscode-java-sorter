export enum Visibility {
    PUBLIC = 0,
    PROTECTED = 1,
    PACKAGE = 2,
    PRIVATE = 3,
}

export enum MemberType {
    FIELD = "FIELD",
    ENUM_CONSTANT = "ENUM_CONSTANT",
    INITIALIZER = "INITIALIZER",
    CONSTRUCTOR = "CONSTRUCTOR",
    METHOD = "METHOD",
    NESTED_TYPE = "NESTED_TYPE",
}

export interface MemberInfo {
    type: MemberType;
    start: number;
    /**
     * 在源代码中的结束偏移量（不含）
     * Exclusive end offset in the source code.
     */
    end: number;
    name: string;
    visibility: Visibility;
    isStatic: boolean;
    paramCount: number;
    nestedKind?: "class" | "interface" | "enum" | "record" | "annotation";
    isAbstract: boolean;
    /**
     * 成员的完整源码文本（含前导空白、注释与注解），用于无损拼接
     * Complete source text of the member (including leading whitespace, comments, and annotations) for lossless reconstruction.
     */
    fullText: string;
}

export interface ClassInfo {
    name: string;
    /**
     * 类体起始偏移量（紧跟左花括号 `{` 之后）
     * Start offset of the class body (immediately after the opening `{`).
     */
    bodyStart: number;
    /**
     * 类体结束偏移量（紧邻右花括号 `}` 之前）
     * End offset of the class body (immediately before the closing `}`).
     */
    bodyEnd: number;
    members: MemberInfo[];
}

export interface IJavaParser {
    parse(source: string): ClassInfo[];
}

export interface SortConfiguration {
    memberOrder: string[];
    /**
     * 同组内成员的可见性排序顺序（空数组表示不启用可见性排序）
     * Visibility sort order within each group (empty array disables visibility sorting).
     */
    visibilityOrder: string[];
    /**
     * 是否对所有类成员启用组内排序（为 false 时字段、枚举常量和初始化块保持原相对顺序）
     * Whether to sort all member categories (when false, fields, enum constants, and initializers keep their relative order).
     */
    sortAllMembers: boolean;
}

export const DEFAULT_SORT_CONFIG: SortConfiguration = {
    memberOrder: [
        "types",
        "staticFields",
        "staticInitializers",
        "staticMethods",
        "fields",
        "initializers",
        "constructors",
        "methods",
    ],
    visibilityOrder: [],
    sortAllMembers: false,
};

