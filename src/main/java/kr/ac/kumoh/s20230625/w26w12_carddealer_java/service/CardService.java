package kr.ac.kumoh.s20230625.w26w12_carddealer_java.service;

import kr.ac.kumoh.s20230625.w26w12_carddealer_java.model.Card;
import kr.ac.kumoh.s20230625.w26w12_carddealer_java.repository.CardRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@Service
public class CardService {

    private final CardRepository repository;

    public CardService(CardRepository repository) {
        this.repository = repository;
    }

    public List<Card> getCards() {
        return repository.getCards();
    }

    public void dealCards() {
        dealCards(5);
    }

    public void dealCards(int count) {
        String[] suits = {"spades", "diamonds", "hearts", "clubs"};

        String[] ranks = {"2", "3", "4", "5", "6", "7", "8",
                "9", "10", "jack", "queen", "king", "ace"};

        repository.deleteAll();

        List<Integer> numbers = new ArrayList<>();

        for (int i = 0; i < 52; i++) {
            numbers.add(i);
        }

        Collections.shuffle(numbers);

        List<Integer> cards = new ArrayList<>(
                numbers.subList(0, Math.min(count, 52))
        );

        Collections.sort(cards);

        for (int number : cards) {
            String suit = suits[number / ranks.length];
            String rank = ranks[number % ranks.length];

            repository.save(new Card(rank, suit));
        }
    }
}