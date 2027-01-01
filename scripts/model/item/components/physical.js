import { StandardItemModel } from "./standard";
let fields = foundry.data.fields;

export class PhysicalItemModel extends StandardItemModel
{
    static LOCALIZATION_PREFIXES = ["WH.Components.physical"];

    get traitsAvailable() {
        return game.wng.config.weaponTraits
    }

    static defineSchema() 
    {
       let schema = super.defineSchema();

       schema.quantity = new fields.NumberField({initial: 1, min: 0});
       schema.value = new fields.NumberField({min: 0});
       schema.rarityKeyword = new fields.StringField({initial: "unrestricted"});
       schema.rarity = new fields.StringField({initial: "common"});

       schema.keywords = new fields.StringField();

        schema.keywordReferences = new fields.ArrayField(
            new fields.StringField(),
            {initial: []}
        );
       
       return schema;
    }

    get keywordItems()
    {
        return this.keywordReferences
            .map(uuid => {
                if (uuid.startsWith("Item."))
                    return game.items.get(uuid.slice(5));
            })
            .filter(item => item?.type === "keyword");
    }

    get factionKeywordItems()
    {
        return this.keywordItems.filter(
            item => item.system.keywordType === "faction"
        );
    }

    get generalKeywordItems()
    {
        return this.keywordItems.filter(
            item => item.system.keywordType !== "faction"
        );
    }

    get isPhysical() 
    {
        return true;
    }

    get Rarity() {
        return game.wng.config.rarity[this.rarity] || "-";
    }

}