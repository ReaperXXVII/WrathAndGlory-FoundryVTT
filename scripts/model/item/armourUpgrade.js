import { PhysicalItemModel } from "./components/physical";
import { TraitsModel } from "./components/traits";

let fields = foundry.data.fields;

export class ArmourUpgradeModel extends PhysicalItemModel
{
    static LOCALIZATION_PREFIXES = [
        "WH.Models.armourUpgrade",
        "WH.Components.physical"
    ];

    get traitsAvailable()
    {
        return game.wng.config.armourTraits;
    }

    static defineSchema()
    {
        let schema = super.defineSchema();

        schema.modifiers = new fields.SchemaField({
            rating: new fields.NumberField({initial: 0}),
            dodgePenalty: new fields.NumberField({initial: 0}),
            encumbrance: new fields.NumberField({initial: 0}),
            flex: new fields.NumberField({initial: 0}),
            layer: new fields.NumberField({initial: 0})
        });

        schema.traits = new fields.EmbeddedDataField(TraitsModel);

        return schema;
    }
}