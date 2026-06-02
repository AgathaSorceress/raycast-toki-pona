import { List, LaunchProps, Color } from "@raycast/api";
import { fetchWords, sitelenPona, sitelenSitelen } from "./util";
import { usePromise } from "@raycast/utils";
import { useState, useEffect } from "react";
import { Word, LocalizedWord } from "@kulupu-linku/sona";

export default function Command(props: LaunchProps<{ arguments: Arguments.SearchNimiLi }>) {
  const arg = props.arguments.word.trim();
  const { data, isLoading } = usePromise(fetchWords);
  const [state, setState] = useState({ searchText: arg, items: filterWords(data ?? [], arg) }); // TODO

  useEffect(() => {
    setState((prev) => ({ ...prev, items: filterWords(data ?? [], state.searchText) }));
  }, [state.searchText]);

  return (
    <List
      filtering={false}
      searchText={state.searchText}
      isShowingDetail={state.items.length !== 0}
      isLoading={isLoading}
      onSearchTextChange={(next) => setState((prev) => ({ ...prev, searchText: next }))}
      searchBarPlaceholder="o alasa">

      {
        state.items.length === 0 ? (
          <List.EmptyView icon={sitelenPona("pakala")} title="alasa ala e nimi :(" description={`Words known: ${data?.length}`} />
        ) : (
          state.items.map(v => <Nimi key={(v as Word).word} word={v} />)
        )
      }
    </List>
  );
}

function Nimi(props: { word: object }) {
  const word = props.word as LocalizedWord;

  return (
    <List.Item
      title={word.word}
      icon={sitelenPona(word.word)}

      accessories={[ { text: { value: `${Object.values(word.usage).pop()}%`, color: Color.SecondaryText } } ]}

      // TODO: svg graph crimes?
      detail={
        <List.Item.Detail
          markdown={
            `
            ## ${word.translations?.en.definition}\n ${word.translations?.en.commentary}
            `.trim()
          }
          metadata={
            <List.Item.Detail.Metadata>
              <List.Item.Detail.Metadata.Label title="Category" text={word.usage_category} />
              <List.Item.Detail.Metadata.Label title="Book" text={word.book} />
              <List.Item.Detail.Metadata.Separator />
              <List.Item.Detail.Metadata.Label title="sitelen pona" icon={sitelenPona(word.word)} />
              <List.Item.Detail.Metadata.Label title="sitelen sitelen" icon={sitelenSitelen(word.word)} />
              <List.Item.Detail.Metadata.Label title="sitelen jelo" text={word.representations?.sitelen_jelo?.at(0)} />
              <List.Item.Detail.Metadata.Label title="sitelen emosi" text={word.representations?.sitelen_emosi} />
              </List.Item.Detail.Metadata>
          }
        />
      }
    />
  )
}

function filterWords(words: Array<[string, object]>, query: string): Array<object> {
  return words.map(([_, v]) => (v as LocalizedWord))
    .filter(word => word.word.includes(query)
      || word.translations?.en.definition.includes(query))
}
