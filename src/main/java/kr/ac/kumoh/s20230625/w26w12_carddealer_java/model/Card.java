package kr.ac.kumoh.s20230625.w26w12_carddealer_java.model;

public record Card(
        String rank,
        String suit
) {
    public String getImageName() {
        return rank + "_of_" + suit + ".png";
    }
}