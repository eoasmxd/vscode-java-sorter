import { ClassInfo } from "../types";
import { AntlrJavaParser } from "./antlr-parser";

export function parseJavaClasses(source: string): ClassInfo[] {
    const parser = new AntlrJavaParser();
    return parser.parse(source);
}
