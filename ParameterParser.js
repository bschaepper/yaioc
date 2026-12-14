"use strict";

const STRINGS_AND_COMMENTS =
    /"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\[\s\S]|[^`\\])*`|\/\/.*$|\/\*[\s\S]*?\*\//mg;
const ARROW_FUNCTION_WITHOUT_PARENTHESES = /^(?:async\s+)?([\w$]+)\s*=>/;
const CLASS_CONSTRUCTOR = /(?:^|[\s;{}])constructor\s*\(/;
const OPENING_BRACKETS = "([{";
const CLOSING_BRACKETS = ")]}";


class ParameterParser {

    static getParameterNames(functionSource) {
        const source = ParameterParser.stripStringsAndComments(functionSource);
        const arrowFunction = source.match(ARROW_FUNCTION_WITHOUT_PARENTHESES);

        if (arrowFunction) {
            return [arrowFunction[1]];
        }

        return ParameterParser.splitParameters(ParameterParser.getParametersSource(source))
            .map((parameter) => parameter.split("=")[0].trim())
            .filter((name) => name !== "");
    }

    static stripStringsAndComments(source) {
        // strings may contain brackets, commas and comment markers
        return source.replace(STRINGS_AND_COMMENTS, (match) => match.startsWith("/") ? " " : "0").trim();
    }

    static getParametersSource(source) {
        if (!/^class\b/.test(source)) {
            return source.slice(source.indexOf("(") + 1);
        }

        const constructor = source.match(CLASS_CONSTRUCTOR);
        return constructor ? source.slice(constructor.index + constructor[0].length) : "";
    }

    static splitParameters(source) {
        const parameters = [""];
        let depth = 0;

        for (const character of source) {
            depth += ParameterParser.getDepthChange(character);

            if (depth < 0) {
                break;
            }

            if (character === "," && depth === 0) {
                parameters.push("");
            } else {
                parameters[parameters.length - 1] += character;
            }
        }

        return parameters;
    }

    static getDepthChange(character) {
        if (OPENING_BRACKETS.includes(character)) {
            return 1;
        }

        return CLOSING_BRACKETS.includes(character) ? -1 : 0;
    }

}

module.exports = ParameterParser;
