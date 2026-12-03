package musictogether;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner initializeSongs(SongRepository songRepository) {

        return args -> {

            addSongIfMissing(
                    songRepository,
                    "Andala Aakashamanta",
                    "",
                    "",
                    "Telugu",
                    "/music/01-andala-aakashamanta.mp3"
            );

            addSongIfMissing(
                    songRepository,
                    "O Range",
                    "",
                    "",
                    "Telugu",
                    "/music/02-o-range.mp3"
            );

            addSongIfMissing(
                    songRepository,
                    "Rooba Rooba",
                    "",
                    "Orange",
                    "Telugu",
                    "/music/03-rooba-rooba.mp3"
            );

            addSongIfMissing(
                    songRepository,
                    "Undiporaadhey - Sad Version",
                    "",
                    "",
                    "Telugu",
                    "/music/04-undiporaadhey-sad.mp3"
            );

            addSongIfMissing(
                    songRepository,
                    "Undiporaadhey",
                    "",
                    "",
                    "Telugu",
                    "/music/05-undiporaadhey.mp3"
            );

            addSongIfMissing(
                    songRepository,
                    "Mallepoola Pallaki",
                    "",
                    "",
                    "Telugu",
                    "/music/06-mallepoola-pallaki.mp3"
            );

            System.out.println("Song library checked: all six songs are available.");
        };
    }

    private void addSongIfMissing(
            SongRepository songRepository,
            String title,
            String artist,
            String album,
            String genre,
            String audioUrl
    ) {
        if (songRepository.findByTitleIgnoreCase(title).isEmpty()) {
            songRepository.save(
                    new Song(
                            title,
                            artist,
                            album,
                            genre,
                            audioUrl,
                            "",
                            null
                    )
            );

            System.out.println("Added song: " + title);
        }
    }
}
