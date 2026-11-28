package kr.ac.kumoh.s20230625.w26w12_carddealer_java.repository;

import kr.ac.kumoh.s20230625.w26w12_carddealer_java.model.Card;
import org.springframework.stereotype.Repository;

import java.util.ArrayList;
import java.util.List;

@Repository
public class InMemoryCardRepository implements CardRepository {

    private final List<Card> cards = new ArrayList<>();

    @Override
    public List<Card> getCards() {
        return List.copyOf(cards);
    }

    @Override
    public void save(Card card) {
        if (!cards.contains(card)) {
            cards.add(card);
        }
    }

    @Override
    public void deleteAll() {
        cards.clear();
    }
}
