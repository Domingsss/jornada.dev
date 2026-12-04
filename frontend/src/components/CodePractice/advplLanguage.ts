import { StreamLanguage } from '@codemirror/language';

// Palavras-chave clássicas de AdvPL e modernas de TLPP para destaque no editor
const KEYWORDS = new Set([
  'user',
  'static',
  'function',
  'return',
  'local',
  'private',
  'public',
  'protected',
  'default',
  'if',
  'elseif',
  'else',
  'endif',
  'for',
  'to',
  'step',
  'next',
  'while',
  'do',
  'enddo',
  'case',
  'otherwise',
  'endcase',
  'begin',
  'transaction',
  'end',
  'sequence',
  'recover',
  'namespace',
  'using',
  'class',
  'from',
  'method',
  'data',
  'constructor',
  'endclass',
  'try',
  'catch',
  'endtry',
  'as',
  'self',
  'nil',
  'and',
  'or',
  'not',
]);

const TYPES_AND_CONSTS = new Set([
  'character',
  'numeric',
  'logical',
  'date',
  'array',
  'object',
  'json',
  'codeblock',
  'longnameclass',
]);

interface AdvplParserState {
  inBlockComment: boolean;
}

/**
 * Analisador léxico leve (StreamLanguage) para AdvPL e TLPP no CodeMirror 6.
 */
export const advplStreamLanguage = StreamLanguage.define<AdvplParserState>({
  startState: () => ({ inBlockComment: false }),

  token(stream, state) {
    if (state.inBlockComment) {
      if (stream.match(/.*?\*\//)) {
        state.inBlockComment = false;
      } else {
        stream.skipToEnd();
      }
      return 'comment';
    }

    if (stream.eatSpace()) {
      return null;
    }

    if (stream.match('//')) {
      stream.skipToEnd();
      return 'comment';
    }

    if (stream.match('/*')) {
      if (!stream.match(/.*?\*\//)) {
        state.inBlockComment = true;
        stream.skipToEnd();
      }
      return 'comment';
    }

    // Diretivas de pré-processador (#include, #define) e anotações REST (@Get, @Post)
    if (stream.match(/^#[a-zA-Z_]+/) || stream.match(/^@[a-zA-Z_]+/)) {
      return 'meta';
    }

    // Literais lógicos (.T. / .F.) e operadores (.And. / .Or. / .Not.)
    if (stream.match(/^\.(?:[TF]|And|Or|Not)\./i)) {
      return 'atom';
    }

    if (stream.match(/^"(?:[^"\\]|\\.)*"/) || stream.match(/^'(?:[^'\\]|\\.)*'/)) {
      return 'string';
    }

    if (stream.match(/^\d+(?:\.\d+)?/)) {
      return 'number';
    }

    if (stream.match(/^[a-zA-Z_][a-zA-Z0-9_]*/)) {
      const word = stream.current().toLowerCase();
      if (KEYWORDS.has(word)) {
        return 'keyword';
      }
      if (TYPES_AND_CONSTS.has(word)) {
        return 'typeName';
      }
      return 'variableName';
    }

    stream.next();
    return null;
  },
});
