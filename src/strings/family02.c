/*
 * Mã nhóm mẫu: family02
 * Người phụ trách: Thư
 * Chức năng: Thống kê danh sách số nguyên.
 * Hồ sơ và quy ước nhập/xuất: docs/families/family02.md
 */
#include <stdio.h>
#include <stdlib.h>
#include <errno.h>

static const unsigned char encoded_0[] = {242,212,198,192,194,157,135,130,212,135,155,206,201,211,194,192,194,213,150,153,135,252,206,201,211,194,192,194,213,149,135,137,137,137,250,173,167};
static const unsigned char encoded_1[] = {206,201,209,198,203,206,195,173,167};
static const unsigned char encoded_2[] = {196,200,210,201,211,154,130,195,135,212,210,202,154,130,203,195,135,215,200,212,206,211,206,209,194,154,130,195,135,201,194,192,198,211,206,209,194,154,130,195,135,221,194,213,200,154,130,195,173,167};
static const unsigned char *encoded_table[] = {encoded_0,encoded_1,encoded_2};
static const unsigned long encoded_sizes[] = {37,9,50};
static char decoded_table[3][50];
static int decoded_ready[3];
static const char *lab_string(unsigned index) {
    if (!decoded_ready[index]) {
        for (unsigned long i = 0; i < encoded_sizes[index]; i++) {
            decoded_table[index][i] = (char)(encoded_table[index][i] ^ 167);
        }
        decoded_ready[index] = 1;
    }
    return decoded_table[index];
}


#define MIN_VALUE (-1000000L)
#define MAX_VALUE 1000000L
#define MAX_COUNT 100

static int parse_integer(const char *text, long *result) {
    char *end = NULL;
    errno = 0;

    long value = strtol(text, &end, 10);

    if (errno != 0 || end == text || *end != '\0') {
        return 0;
    }

    if (value < MIN_VALUE || value > MAX_VALUE) {
        return 0;
    }

    *result = value;
    return 1;
}

int main(int argc, char *argv[]) {
    if (argc < 2 || argc > MAX_COUNT + 1) {
        fprintf(stderr, lab_string(0),
                argv[0]);
        return 2;
    }

    long sum = 0;
    int positive = 0;
    int negative = 0;
    int zero = 0;
    int count = argc - 1;

    for (int i = 1; i < argc; i++) {
        long value;

        if (!parse_integer(argv[i], &value)) {
            printf(lab_string(1));
            return 2;
        }

        sum += value;

        if (value > 0) {
            positive++;
        } else if (value < 0) {
            negative++;
        } else {
            zero++;
        }
    }

    printf(lab_string(2),
           count, sum, positive, negative, zero);

    return 0;
}
