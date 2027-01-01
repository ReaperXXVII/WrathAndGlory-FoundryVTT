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
    getTraitModifier(name)
{
    let total = 0;

    for (let trait of this.traits.list.filter(t => t.name === name))
    {
        const rating = Number(trait.rating);

        if (trait.type === "remove" &&
            (!trait.rating || !Number.isFinite(rating)))
        {
            return "Remove";
        }

        if (Number.isFinite(rating))
        {
            total += trait.type === "remove"
                ? -rating
                : rating;
        }
    }

    return total > 0 ? `+${total}` : String(total);
}

get heavyModifier()
{
    return this.getTraitModifier("armourHeavy");
}

get bulkModifier()
{
    return this.getTraitModifier("bulk");
}

get cumbersomeModifier()
{
    return this.getTraitModifier("cumbersome");
}
}