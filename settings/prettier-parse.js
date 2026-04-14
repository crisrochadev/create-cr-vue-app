import prettier from "prettier";
export default async function parseContent(content, parser = "vue") {
  return await prettier.format(content, {
    parser,
    singleQuote: true,
    semi: false,
  });
}
